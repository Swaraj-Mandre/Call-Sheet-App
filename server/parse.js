import { normaliseSheet } from '../src/lib/sheet.js'
import { isValidDate, toTime24 } from '../src/lib/time.js'

// The AI helper's server side. It is kept out of /api on purpose: this file
// is plain logic that takes a Request and returns a Response, so the Vercel
// function (api/parse.js), our local dev server (vite.config.js) and the
// tests all call the same code.
//
// Flow: check the request -> ask Groq for JSON in our exact shape -> check
// the answer again ourselves -> send back clean data.

export const MAX_INPUT_CHARS = 4000
const MAX_ROWS = 60
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
// Groq's strict structured outputs (constrained decoding) work with this
// model, so the reply is forced to match SCHEMA. See decision D-004.
export const MODEL = 'openai/gpt-oss-20b'
const TIMEOUT_MS = 20000

// The JSON shape the model must return. In strict mode every field has to be
// listed as required, so "not mentioned" is an empty string, not a missing key.
const text = { type: 'string' }
const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['shootDay', 'scenes', 'cast'],
  properties: {
    shootDay: {
      type: 'object',
      additionalProperties: false,
      required: ['title', 'date', 'location', 'generalCall'],
      properties: { title: text, date: text, location: text, generalCall: text },
    },
    scenes: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['number', 'description', 'time'],
        properties: { number: text, description: text, time: text },
      },
    },
    cast: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'character', 'callTime'],
        properties: { name: text, character: text, callTime: text },
      },
    },
  },
}

const INSTRUCTIONS = `You turn a film crew's rough notes into call sheet data.
Extract only what the text says. Never invent scenes, people, times or places.
- scenes: one entry per scene. "number" is the scene label without the word "Scene" or "Sc" (e.g. "12A"). "description" is a short phrase in the text's own words. "time" is when that scene is scheduled.
- cast: actors and when they are called. "character" is who they play, if given.
- shootDay: production title, shoot date, location and general call time, only if stated.
- Write every time as 24-hour HH:MM (6:45am -> 06:45, 2.30 pm -> 14:30).
- Write the date as YYYY-MM-DD. If the year is missing, use the year of today's date: {today}.
- Use an empty string for anything not stated.
- "Day 12" or "Shoot day 3" counts shooting days. It is never the date and never the production title.`

// Builds what we send to Groq. Exported so a test can check it.
export function buildGroqRequest(notes, today = new Date().toISOString().slice(0, 10)) {
  return {
    model: MODEL,
    messages: [
      { role: 'system', content: INSTRUCTIONS.replace('{today}', today) },
      { role: 'user', content: notes },
    ],
    response_format: {
      type: 'json_schema',
      json_schema: { name: 'call_sheet', strict: true, schema: SCHEMA },
    },
  }
}

// Even with strict mode we do not trust the model blindly: times are
// re-read with our own parser, empty rows are dropped, text is trimmed and
// capped. normaliseSheet is the same check we use on saved data.
export function cleanModelOutput(output) {
  const day = output?.shootDay ?? {}
  const sheet = normaliseSheet({
    title: day.title,
    date: isValidDate(day.date) ? day.date : '',
    location: day.location,
    generalCall: toTime24(day.generalCall),
    scenes: (Array.isArray(output?.scenes) ? output.scenes : []).slice(0, MAX_ROWS).map((scene) => ({
      ...scene,
      time: toTime24(scene?.time),
    })),
    cast: (Array.isArray(output?.cast) ? output.cast : []).slice(0, MAX_ROWS).map((member) => ({
      ...member,
      callTime: toTime24(member?.callTime),
    })),
  })

  // Ids are the browser's job when it adds the rows.
  const withoutId = ({ id: _id, ...row }) => row
  return { ...sheet, scenes: sheet.scenes.map(withoutId), cast: sheet.cast.map(withoutId) }
}

// The handler. `apiKey` and `fetchImpl` are passed in, never read here, so
// tests can use a fake Groq and never need a real key.
export async function handleParse(request, { apiKey, fetchImpl = fetch } = {}) {
  if (request.method !== 'POST') {
    return reply(405, { error: 'Use POST.' })
  }
  if (!apiKey) {
    return reply(500, { error: 'The AI helper is not set up on this server yet.' })
  }

  let notes
  try {
    notes = (await request.json())?.text
  } catch {
    return reply(400, { error: 'Send JSON like { "text": "..." }.' })
  }
  if (typeof notes !== 'string' || !notes.trim()) {
    return reply(400, { error: 'Paste some text first.' })
  }
  if (notes.length > MAX_INPUT_CHARS) {
    return reply(400, { error: `Keep it under ${MAX_INPUT_CHARS} characters.` })
  }

  let groqResponse
  try {
    groqResponse = await fetchImpl(GROQ_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify(buildGroqRequest(notes)),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
  } catch {
    return reply(502, { error: 'Could not reach the AI service. Try again.' })
  }

  if (groqResponse.status === 429) {
    return reply(429, { error: 'The AI helper is busy right now. Try again in a minute.' })
  }
  if (!groqResponse.ok) {
    // Log the status only. Never the pasted text, which may be an unreleased script.
    console.error('Groq error', groqResponse.status)
    return reply(502, { error: 'The AI service had a problem. Try again, or add rows by hand.' })
  }

  try {
    const data = await groqResponse.json()
    const content = JSON.parse(data.choices[0].message.content)
    return reply(200, cleanModelOutput(content))
  } catch {
    return reply(502, { error: 'The AI answer could not be read. Try again.' })
  }
}

function reply(status, body) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

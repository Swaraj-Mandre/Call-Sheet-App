import { describe, expect, it } from 'vitest'
import { buildGroqRequest, cleanModelOutput, handleParse, MAX_INPUT_CHARS, MODEL } from './parse.js'

// A pretend Groq: returns whatever `content` we give it, the way the real
// API wraps the model's answer. Also remembers what it was sent.
function fakeGroq(content, status = 200) {
  const calls = []
  const fetchImpl = async (url, options) => {
    calls.push({ url, body: JSON.parse(options.body), headers: options.headers })
    return new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status })
  }
  return { fetchImpl, calls }
}

function post(body) {
  return new Request('http://localhost/api/parse', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

const goodAnswer = JSON.stringify({
  shootDay: { title: 'Monsoon Express', date: '2026-12-14', location: 'Fort Kochi', generalCall: '6am' },
  scenes: [
    { number: '12', description: 'Jetty wide shot', time: '06:45' },
    { number: '14', description: 'Tea shop', time: '10.30' },
  ],
  cast: [{ name: 'Anjali Nair', character: 'Meera', callTime: '5:45 am' }],
})

describe('handleParse: checking the request', () => {
  it('only accepts POST', async () => {
    const response = await handleParse(new Request('http://localhost/api/parse'), { apiKey: 'k' })
    expect(response.status).toBe(405)
  })

  it('says clearly when the key is missing on the server', async () => {
    const response = await handleParse(post({ text: 'Sc 1 at 9' }), { apiKey: '' })
    expect(response.status).toBe(500)
  })

  it('rejects empty, broken and oversized input before calling the AI', async () => {
    const { fetchImpl, calls } = fakeGroq(goodAnswer)
    const options = { apiKey: 'k', fetchImpl }

    expect((await handleParse(post({ text: '   ' }), options)).status).toBe(400)
    expect((await handleParse(post('{not json'), options)).status).toBe(400)
    expect((await handleParse(post({ text: 'x'.repeat(MAX_INPUT_CHARS + 1) }), options)).status).toBe(400)
    expect(calls).toHaveLength(0) // nothing was sent to Groq
  })
})

describe('handleParse: talking to Groq', () => {
  it('sends the notes with the strict schema and the key', async () => {
    const { fetchImpl, calls } = fakeGroq(goodAnswer)
    await handleParse(post({ text: 'Sc 12 jetty 6:45' }), { apiKey: 'secret', fetchImpl })

    expect(calls[0].headers.Authorization).toBe('Bearer secret')
    expect(calls[0].body.model).toBe(MODEL)
    expect(calls[0].body.response_format.json_schema.strict).toBe(true)
    expect(calls[0].body.messages[1].content).toBe('Sc 12 jetty 6:45')
  })

  it('returns clean rows, with times turned into HH:MM', async () => {
    const { fetchImpl } = fakeGroq(goodAnswer)
    const response = await handleParse(post({ text: 'notes' }), { apiKey: 'k', fetchImpl })
    const found = await response.json()

    expect(response.status).toBe(200)
    expect(found.generalCall).toBe('06:00')
    expect(found.scenes.map((s) => s.time)).toEqual(['06:45', '10:30'])
    expect(found.cast[0]).toEqual({ name: 'Anjali Nair', character: 'Meera', callTime: '05:45' })
    expect(found.scenes[0]).not.toHaveProperty('id')
  })

  it('passes on "busy" when Groq rate-limits us', async () => {
    const { fetchImpl } = fakeGroq('', 429)
    const response = await handleParse(post({ text: 'notes' }), { apiKey: 'k', fetchImpl })
    expect(response.status).toBe(429)
  })

  it('fails politely when the answer is not usable JSON', async () => {
    const { fetchImpl } = fakeGroq('Sorry, I cannot help with that')
    const response = await handleParse(post({ text: 'notes' }), { apiKey: 'k', fetchImpl })
    expect(response.status).toBe(502)
    expect((await response.json()).error).toMatch(/could not be read/)
  })

  it('fails politely when Groq cannot be reached', async () => {
    const fetchImpl = async () => {
      throw new TypeError('fetch failed')
    }
    const response = await handleParse(post({ text: 'notes' }), { apiKey: 'k', fetchImpl })
    expect(response.status).toBe(502)
  })
})

describe('cleanModelOutput', () => {
  it('drops empty rows and impossible values the model might still produce', () => {
    const found = cleanModelOutput({
      shootDay: { title: '', date: '2026-02-30', location: '', generalCall: 'early' },
      scenes: [{ number: '', description: '', time: '' }, { number: '3', description: 'Car', time: '25:00' }],
      cast: [{ name: '', character: 'Ghost', callTime: '06:00' }],
    })
    expect(found.date).toBe('')
    expect(found.generalCall).toBe('')
    expect(found.scenes).toEqual([{ number: '3', description: 'Car', time: '' }])
    expect(found.cast).toEqual([])
  })

  it('copes with a completely wrong shape', () => {
    expect(cleanModelOutput(null).scenes).toEqual([])
  })
})

describe('buildGroqRequest', () => {
  it("puts today's date in the instructions so a missing year can be filled", () => {
    const body = buildGroqRequest('notes', '2026-12-13')
    expect(body.messages[0].content).toContain('2026-12-13')
  })
})

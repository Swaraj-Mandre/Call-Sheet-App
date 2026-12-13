import { compareTimes, isValidDate, isValidTime } from './time.js'

// The whole app works on one plain object, the "sheet":
//
//   {
//     title, date, location, generalCall,
//     scenes: [{ id, number, description, time }],
//     cast:   [{ id, name, character, callTime }],
//   }
//
// Everything in this file is a pure function (data in, data out, no screen,
// no storage), which is what makes it easy to test.

export function createId() {
  return crypto.randomUUID()
}

export function createEmptySheet() {
  return { title: '', date: '', location: '', generalCall: '', scenes: [], cast: [] }
}

export function hasContent(sheet) {
  return Boolean(
    sheet.title || sheet.date || sheet.location || sheet.generalCall ||
      sheet.scenes.length || sheet.cast.length,
  )
}

// Scene "numbers" are really labels: "2", "10", "10A". Plain text sorting
// would put "10" before "2", so we ask for numeric-aware ordering instead.
export function compareSceneNumbers(a, b) {
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' })
}

// Scenes by time; scenes at the same time by scene number.
export function sortScenes(scenes) {
  return [...scenes].sort(
    (a, b) => compareTimes(a.time, b.time) || compareSceneNumbers(a.number, b.number),
  )
}

// Cast by call time; people called together, alphabetically.
export function sortCast(cast) {
  return [...cast].sort(
    (a, b) => compareTimes(a.callTime, b.callTime) || a.name.localeCompare(b.name),
  )
}

// Form checks. Each returns an object of { field: message } for what is wrong,
// so an empty object means the row is fine.
export function validateScene({ number, time }) {
  const errors = {}
  if (!number?.trim()) errors.number = 'Add a scene number'
  if (!isValidTime(time)) errors.time = 'Pick a time'
  return errors
}

export function validateCast({ name, callTime }) {
  const errors = {}
  if (!name?.trim()) errors.name = 'Add a name'
  if (!isValidTime(callTime)) errors.callTime = 'Pick a call time'
  return errors
}

// Adds what the AI helper found to the current sheet. New scenes and cast are
// appended (with fresh ids); shoot-day fields are only filled where they are
// still empty, so the helper never overwrites something you typed yourself.
export function mergeFound(sheet, found) {
  const fillIfEmpty = (field) => sheet[field] || found[field] || ''
  return {
    ...sheet,
    title: fillIfEmpty('title'),
    date: fillIfEmpty('date'),
    location: fillIfEmpty('location'),
    generalCall: fillIfEmpty('generalCall'),
    scenes: [...sheet.scenes, ...found.scenes.map((row) => ({ ...row, id: createId() }))],
    cast: [...sheet.cast, ...found.cast.map((row) => ({ ...row, id: createId() }))],
  }
}

// ---------------------------------------------------------------------------
// Data that comes from outside our own code (browser storage today, a shared
// link or the AI helper later) could be anything: old formats, hand edits,
// junk. normaliseSheet turns it into a safe sheet, or returns null if it is
// not a sheet at all. This is the runtime check TypeScript could not give us.

const MAX_TEXT = 300

function cleanText(value) {
  return typeof value === 'string' ? value.trim().slice(0, MAX_TEXT) : ''
}

function cleanScene(row) {
  if (!row || typeof row !== 'object') return null
  const scene = {
    id: cleanText(row.id) || createId(),
    number: cleanText(row.number),
    description: cleanText(row.description),
    time: isValidTime(row.time) ? row.time : '',
  }
  // A row with neither a number nor a description carries no information.
  return scene.number || scene.description ? scene : null
}

function cleanCastMember(row) {
  if (!row || typeof row !== 'object') return null
  const member = {
    id: cleanText(row.id) || createId(),
    name: cleanText(row.name),
    character: cleanText(row.character),
    callTime: isValidTime(row.callTime) ? row.callTime : '',
  }
  return member.name ? member : null
}

export function normaliseSheet(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null

  return {
    title: cleanText(raw.title),
    date: isValidDate(raw.date) ? raw.date : '',
    location: cleanText(raw.location),
    generalCall: isValidTime(raw.generalCall) ? raw.generalCall : '',
    scenes: Array.isArray(raw.scenes) ? raw.scenes.map(cleanScene).filter(Boolean) : [],
    cast: Array.isArray(raw.cast) ? raw.cast.map(cleanCastMember).filter(Boolean) : [],
  }
}

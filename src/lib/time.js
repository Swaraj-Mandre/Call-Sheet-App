// Times are stored the way <input type="time"> gives them: 24-hour "HH:MM"
// text such as "06:30" or "18:45". Keeping that one format everywhere means
// sorting is plain text comparison ("06:30" < "18:45"), and we only turn it
// into "6:30 AM" at the last moment, for people to read.
// Dates work the same way: "YYYY-MM-DD", straight from <input type="date">.

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// True for a valid "HH:MM" between 00:00 and 23:59.
export function isValidTime(value) {
  return typeof value === 'string' && TIME_PATTERN.test(value)
}

// True for a real calendar date in "YYYY-MM-DD" form (so "2026-02-30" is false).
export function isValidDate(value) {
  if (typeof value !== 'string') return false
  const match = DATE_PATTERN.exec(value)
  if (!match) return false
  const [, year, month, day] = match.map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

// "18:45" -> "6:45 PM". Empty stays empty. Anything we don't understand is
// returned as it is, so a bad value is still visible instead of vanishing.
export function formatTime(value) {
  if (!value) return ''
  if (!isValidTime(value)) return value

  const [hours, minutes] = value.split(':').map(Number)
  const period = hours < 12 ? 'AM' : 'PM'
  // 0 o'clock is 12 AM and 12 o'clock is 12 PM on a 12-hour clock.
  const hour12 = hours % 12 === 0 ? 12 : hours % 12

  return `${hour12}:${String(minutes).padStart(2, '0')} ${period}`
}

// "2026-12-14" -> "Mon, 14 Dec 2026".
// We build the Date from its parts on purpose: new Date("2026-12-14") is read
// as midnight UTC, which shows the previous day for anyone west of London.
export function formatDate(value) {
  if (!isValidDate(value)) return value || ''
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return `${WEEKDAYS[date.getDay()]}, ${day} ${MONTHS[month - 1]} ${year}`
}

// Turns the ways people (and AI models) write times into our "HH:MM":
// "6:45am" -> "06:45", "10.30" -> "10:30", "7 PM" -> "19:00", "12am" -> "00:00".
// Returns "" when it is not a time we can trust, rather than guessing.
const LOOSE_TIME = /^\s*(\d{1,2})(?:[:.](\d{2}))?\s*(?:([ap])\.?\s*m\.?)?\s*$/i

export function toTime24(value) {
  if (typeof value !== 'string') return ''
  const match = LOOSE_TIME.exec(value)
  if (!match) return ''

  let hours = Number(match[1])
  const minutes = Number(match[2] ?? 0)
  const period = match[3]?.toLowerCase()

  if (minutes > 59) return ''
  if (period) {
    if (hours < 1 || hours > 12) return '' // "13 pm" is not a real time
    hours = (hours % 12) + (period === 'p' ? 12 : 0)
  } else if (hours > 23) {
    return ''
  }

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

// Sort helper for times. Valid times go in clock order; rows without a time
// (or with a broken one) go to the end, so they never hide the real schedule.
export function compareTimes(a, b) {
  const aValid = isValidTime(a)
  const bValid = isValidTime(b)
  if (aValid && bValid) return a < b ? -1 : a > b ? 1 : 0
  if (aValid) return -1
  if (bValid) return 1
  return 0
}

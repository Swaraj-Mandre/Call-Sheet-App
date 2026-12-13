// Times are stored the way <input type="time"> gives them: 24-hour "HH:MM"
// text such as "06:30" or "18:45". Keeping that one format everywhere means
// sorting is plain text comparison ("06:30" < "18:45"), and we only turn it
// into "6:30 AM" at the last moment, for people to read.

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/

// True for a valid "HH:MM" between 00:00 and 23:59.
export function isValidTime(value) {
  return typeof value === 'string' && TIME_PATTERN.test(value)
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

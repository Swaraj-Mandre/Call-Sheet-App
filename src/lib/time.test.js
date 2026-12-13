import { describe, expect, it } from 'vitest'
import { compareTimes, formatDate, formatTime, isValidDate, isValidTime, toTime24 } from './time.js'

describe('toTime24', () => {
  it('understands the usual ways people write times', () => {
    expect(toTime24('6:45am')).toBe('06:45')
    expect(toTime24('6:45 A.M.')).toBe('06:45')
    expect(toTime24('10.30')).toBe('10:30')
    expect(toTime24('7 PM')).toBe('19:00')
    expect(toTime24('19:30')).toBe('19:30')
  })

  it('gets midnight and noon right', () => {
    expect(toTime24('12am')).toBe('00:00')
    expect(toTime24('12:15 pm')).toBe('12:15')
  })

  it('refuses things that are not times', () => {
    expect(toTime24('25:00')).toBe('')
    expect(toTime24('13 pm')).toBe('')
    expect(toTime24('after lunch')).toBe('')
    expect(toTime24(null)).toBe('')
  })
})

describe('isValidTime', () => {
  it('accepts 24-hour HH:MM times', () => {
    expect(isValidTime('00:00')).toBe(true)
    expect(isValidTime('06:30')).toBe(true)
    expect(isValidTime('23:59')).toBe(true)
  })

  it('rejects anything else', () => {
    expect(isValidTime('24:00')).toBe(false)
    expect(isValidTime('6:30')).toBe(false) // must be two digits
    expect(isValidTime('7:30 AM')).toBe(false)
    expect(isValidTime('')).toBe(false)
    expect(isValidTime(undefined)).toBe(false)
  })
})

describe('formatTime', () => {
  it('turns morning and evening times into 12-hour text', () => {
    expect(formatTime('06:30')).toBe('6:30 AM')
    expect(formatTime('18:45')).toBe('6:45 PM')
  })

  it('handles the two tricky hours: midnight and noon', () => {
    expect(formatTime('00:15')).toBe('12:15 AM')
    expect(formatTime('12:00')).toBe('12:00 PM')
  })

  it('keeps empty and unknown values visible instead of hiding them', () => {
    expect(formatTime('')).toBe('')
    expect(formatTime('after lunch')).toBe('after lunch')
  })
})

describe('isValidDate', () => {
  it('accepts real dates only', () => {
    expect(isValidDate('2026-12-14')).toBe(true)
    expect(isValidDate('2028-02-29')).toBe(true) // leap year
    expect(isValidDate('2026-02-30')).toBe(false)
    expect(isValidDate('14/12/2026')).toBe(false)
  })
})

describe('formatDate', () => {
  it('writes the date out with its weekday', () => {
    expect(formatDate('2026-12-14')).toBe('Mon, 14 Dec 2026')
  })

  it('does not slip to the previous day', () => {
    // A classic bug: new Date("2026-01-01") is UTC midnight.
    expect(formatDate('2026-01-01')).toBe('Thu, 1 Jan 2026')
  })

  it('leaves empty input empty', () => {
    expect(formatDate('')).toBe('')
  })
})

describe('compareTimes', () => {
  it('puts times in clock order, and missing times last', () => {
    const times = ['14:00', '', '06:30', 'soon', '09:15']
    expect([...times].sort(compareTimes)).toEqual(['06:30', '09:15', '14:00', '', 'soon'])
  })
})

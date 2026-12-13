import { describe, expect, it } from 'vitest'
import { formatTime, isValidTime } from './time.js'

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

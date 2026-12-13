import { describe, expect, it } from 'vitest'
import { loadSheet, saveSheet, STORAGE_KEY } from './storage.js'
import { createSampleSheet } from './sample.js'

// A stand-in for the browser's localStorage, so these tests run in Node.
function fakeStorage(initial = {}) {
  const data = { ...initial }
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value)
    },
  }
}

describe('storage', () => {
  it('gives back exactly what was saved', () => {
    const storage = fakeStorage()
    const sheet = createSampleSheet()
    expect(saveSheet(sheet, storage)).toBe(true)
    expect(loadSheet(storage)).toEqual(sheet)
  })

  it('returns null when nothing is saved yet', () => {
    expect(loadSheet(fakeStorage())).toBeNull()
  })

  it('survives damaged saved data instead of crashing', () => {
    const storage = fakeStorage({ [STORAGE_KEY]: '{ this is not json' })
    expect(loadSheet(storage)).toBeNull()
  })

  it('reports failure when the browser refuses to save', () => {
    const fullStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    }
    expect(saveSheet(createSampleSheet(), fullStorage)).toBe(false)
  })
})

import { describe, expect, it } from 'vitest'
import {
  compareSceneNumbers,
  createEmptySheet,
  hasContent,
  mergeFound,
  normaliseSheet,
  sortCast,
  sortScenes,
  validateCast,
  validateScene,
} from './sheet.js'

describe('sortScenes', () => {
  it('orders scenes by time', () => {
    const scenes = [
      { id: 'a', number: '5', time: '14:00' },
      { id: 'b', number: '3', time: '07:30' },
      { id: 'c', number: '9', time: '10:00' },
    ]
    expect(sortScenes(scenes).map((s) => s.id)).toEqual(['b', 'c', 'a'])
  })

  it('breaks ties on scene number the way people count: 2, 10, 10A', () => {
    const scenes = [
      { id: 'x', number: '10A', time: '08:00' },
      { id: 'y', number: '2', time: '08:00' },
      { id: 'z', number: '10', time: '08:00' },
    ]
    expect(sortScenes(scenes).map((s) => s.number)).toEqual(['2', '10', '10A'])
  })

  it('does not change the list it was given', () => {
    const scenes = [
      { id: 'a', number: '2', time: '09:00' },
      { id: 'b', number: '1', time: '08:00' },
    ]
    sortScenes(scenes)
    expect(scenes[0].id).toBe('a')
  })
})

describe('sortCast', () => {
  it('orders cast by call time, then by name', () => {
    const cast = [
      { id: '1', name: 'Zara', callTime: '06:00' },
      { id: '2', name: 'Anu', callTime: '06:00' },
      { id: '3', name: 'Ben', callTime: '05:00' },
    ]
    expect(sortCast(cast).map((c) => c.name)).toEqual(['Ben', 'Anu', 'Zara'])
  })
})

describe('compareSceneNumbers', () => {
  it('is numeric-aware', () => {
    expect(compareSceneNumbers('2', '10')).toBeLessThan(0)
    expect(compareSceneNumbers('10', '10A')).toBeLessThan(0)
  })
})

describe('validation', () => {
  it('needs a scene number and a time', () => {
    expect(validateScene({ number: '', time: '' })).toEqual({
      number: 'Add a scene number',
      time: 'Pick a time',
    })
    expect(validateScene({ number: '12', time: '08:00' })).toEqual({})
  })

  it('needs a cast name and a call time; character is optional', () => {
    expect(validateCast({ name: '  ', callTime: '06:00' })).toHaveProperty('name')
    expect(validateCast({ name: 'Anjali', callTime: '06:00', character: '' })).toEqual({})
  })
})

describe('mergeFound', () => {
  it('adds new rows with ids and only fills shoot-day fields that are empty', () => {
    const sheet = {
      ...createEmptySheet(),
      title: 'My title',
      scenes: [{ id: 'old', number: '1', description: '', time: '07:00' }],
    }
    const found = {
      title: 'AI title',
      date: '2026-12-14',
      location: '',
      generalCall: '06:00',
      scenes: [{ number: '2', description: 'Pier', time: '08:00' }],
      cast: [{ name: 'Anjali', character: '', callTime: '06:00' }],
    }

    const merged = mergeFound(sheet, found)
    expect(merged.title).toBe('My title') // never overwrite what you typed
    expect(merged.date).toBe('2026-12-14')
    expect(merged.scenes.map((s) => s.number)).toEqual(['1', '2'])
    expect(merged.scenes[1].id).toBeTruthy()
    expect(merged.cast).toHaveLength(1)
  })
})

describe('hasContent', () => {
  it('is false for a fresh sheet and true once anything is filled', () => {
    expect(hasContent(createEmptySheet())).toBe(false)
    expect(hasContent({ ...createEmptySheet(), location: 'Kochi' })).toBe(true)
  })
})

describe('normaliseSheet', () => {
  it('rejects things that are not a sheet', () => {
    expect(normaliseSheet(null)).toBeNull()
    expect(normaliseSheet('hello')).toBeNull()
    expect(normaliseSheet([1, 2, 3])).toBeNull()
  })

  it('fills in missing parts instead of crashing', () => {
    expect(normaliseSheet({})).toEqual(createEmptySheet())
  })

  it('drops broken values and empty rows, keeps the good ones', () => {
    const sheet = normaliseSheet({
      title: '  Monsoon Express  ',
      date: 'not a date',
      generalCall: '25:99',
      scenes: [
        { id: 's1', number: '12', description: 'Chase', time: '08:00' },
        { number: '', description: '' }, // empty: dropped
        'junk', // not a row: dropped
        { number: '14', time: 'later' }, // bad time: kept, time cleared
      ],
      cast: [{ name: 'Anjali', callTime: '06:00' }, { character: 'No name' }],
    })

    expect(sheet.title).toBe('Monsoon Express')
    expect(sheet.date).toBe('')
    expect(sheet.generalCall).toBe('')
    expect(sheet.scenes).toHaveLength(2)
    expect(sheet.scenes[1].time).toBe('')
    expect(sheet.scenes[1].id).toBeTruthy() // a missing id gets created
    expect(sheet.cast.map((c) => c.name)).toEqual(['Anjali'])
  })

  it('keeps Malayalam and other non-English text intact', () => {
    const sheet = normaliseSheet({ location: 'ഫോർട്ട് കൊച്ചി' })
    expect(sheet.location).toBe('ഫോർട്ട് കൊച്ചി')
  })
})

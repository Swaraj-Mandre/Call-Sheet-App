import { describe, expect, it } from 'vitest'
import { buildShareLink, decodeSheet, encodeSheet, readSharedFromHash } from './share.js'
import { createSampleSheet } from './sample.js'

describe('share link', () => {
  it('gets back the same sheet it packed (apart from row ids)', () => {
    const sheet = createSampleSheet()
    const back = decodeSheet(encodeSheet(sheet))
    expect(back.title).toBe(sheet.title)
    expect(back.scenes.map((s) => s.number)).toEqual(sheet.scenes.map((s) => s.number))
    expect(back.cast[0].name).toBe(sheet.cast[0].name)
    expect(back.scenes[0].id).toBeTruthy() // fresh ids are made on arrival
  })

  it('keeps Malayalam text intact', () => {
    const sheet = { ...createSampleSheet(), location: 'ഫോർട്ട് കൊച്ചി' }
    expect(decodeSheet(encodeSheet(sheet)).location).toBe('ഫോർട്ട് കൊച്ചി')
  })

  it('makes a link with only link-safe characters', () => {
    const link = buildShareLink(createSampleSheet(), 'https://example.app')
    expect(link.startsWith('https://example.app/#s=')).toBe(true)
    expect(link.split('#s=')[1]).toMatch(/^[A-Za-z0-9_-]+$/)
  })

  it('stays a sensible length for a full day', () => {
    // Long links can get cut off in some chat apps; the sample day fits easily.
    expect(buildShareLink(createSampleSheet(), 'https://example.app').length).toBeLessThan(2000)
  })

  it('reports a damaged link instead of crashing', () => {
    const good = encodeSheet(createSampleSheet())
    expect(readSharedFromHash('#s=' + good.slice(0, 40)).status).toBe('broken')
    expect(readSharedFromHash('#s=!!!').status).toBe('broken')
    expect(readSharedFromHash('').status).toBe('none')
    expect(readSharedFromHash('#s=' + good).status).toBe('ok')
  })
})

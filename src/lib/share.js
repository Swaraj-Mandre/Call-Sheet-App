import { normaliseSheet } from './sheet.js'

// Sharing without a database: the whole sheet is packed into the link
// itself, after the "#". Browsers never send the part after "#" to a server,
// so the sheet goes from one phone to another without being stored anywhere.
//
//   sheet -> JSON text -> UTF-8 bytes -> base64url -> https://.../#s=eyJ0...
//
// The UTF-8 step matters: the browser's btoa() only accepts Latin letters,
// so Malayalam names would crash it without converting to bytes first.

const PREFIX = '#s='

export function encodeSheet(sheet) {
  // Row ids are only for React; leaving them out makes the link shorter.
  const compact = {
    ...sheet,
    scenes: sheet.scenes.map(({ id: _id, ...row }) => row),
    cast: sheet.cast.map(({ id: _id, ...row }) => row),
  }
  const bytes = new TextEncoder().encode(JSON.stringify(compact))
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  // base64url: base64 with the three characters that are awkward in links swapped out.
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

// Returns a clean sheet, or null if the link is damaged (cut off in a chat
// app, edited by hand). Goes through the same safety check as saved data.
export function decodeSheet(encoded) {
  try {
    const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/')
    const binary = atob(base64)
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
    return normaliseSheet(JSON.parse(new TextDecoder().decode(bytes)))
  } catch {
    return null
  }
}

export function buildShareLink(sheet, origin = window.location.origin) {
  return `${origin}/${PREFIX}${encodeSheet(sheet)}`
}

// What the current address holds: no shared sheet, a good one, or a broken one.
export function readSharedFromHash(hash = window.location.hash) {
  if (!hash.startsWith(PREFIX)) return { status: 'none' }
  const sheet = decodeSheet(hash.slice(PREFIX.length))
  return sheet ? { status: 'ok', sheet } : { status: 'broken' }
}

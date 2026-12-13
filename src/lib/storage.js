import { normaliseSheet } from './sheet.js'

// The sheet lives in the browser's localStorage, so it survives a refresh or
// closing the tab, with no account and no server. The "v1" in the key lets a
// future version change the format without tripping over old saved data.
const STORAGE_KEY = 'call-sheet/v1'

// `storage` is a parameter only so tests can pass a fake one; the app always
// uses the real localStorage.

// Returns the saved sheet, or null when there is nothing usable saved.
export function loadSheet(storage = window.localStorage) {
  try {
    const saved = storage.getItem(STORAGE_KEY)
    return saved ? normaliseSheet(JSON.parse(saved)) : null
  } catch {
    // Broken JSON, or storage blocked (some private-browsing modes).
    // Starting with an empty sheet beats crashing on a white screen.
    return null
  }
}

// Returns false if saving failed (storage full or blocked), so the screen can say so.
export function saveSheet(sheet, storage = window.localStorage) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(sheet))
    return true
  } catch {
    return false
  }
}

export { STORAGE_KEY }

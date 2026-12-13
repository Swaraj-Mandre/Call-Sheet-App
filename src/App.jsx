import { useEffect, useRef, useState } from 'react'
import { MotionConfig } from 'motion/react'
import Header from './components/Header.jsx'
import ShootDayForm from './components/ShootDayForm.jsx'
import EntrySection from './components/EntrySection.jsx'
import CallSheet from './components/CallSheet.jsx'
import UndoToast from './components/UndoToast.jsx'
import AiHelper from './components/AiHelper.jsx'
import SheetActions from './components/SheetActions.jsx'
import SharedView from './components/SharedView.jsx'
import { readSharedFromHash } from './lib/share.js'
import {
  createEmptySheet,
  createId,
  hasContent,
  mergeFound,
  sortCast,
  sortScenes,
  validateCast,
  validateScene,
} from './lib/sheet.js'
import { loadSheet, saveSheet } from './lib/storage.js'
import { createSampleSheet } from './lib/sample.js'

// What each section's form asks for. EntrySection and EntryForm are generic;
// these lists are the only place scenes and cast differ.
const SCENE_FIELDS = [
  { name: 'number', label: 'Scene', placeholder: '12A' },
  { name: 'time', label: 'Time', type: 'time' },
  { name: 'description', label: 'What happens', placeholder: 'Chase on the pier', wide: true, optional: true },
]

const CAST_FIELDS = [
  { name: 'name', label: 'Name', placeholder: 'Anjali Nair', wide: true },
  { name: 'character', label: 'Character', placeholder: 'Meera', optional: true },
  { name: 'callTime', label: 'Call time', type: 'time' },
]

const UNDO_SECONDS = 6

export default function App() {
  // The whole call sheet is one piece of state. On first render we read what
  // was saved last time; the function form means this runs only once.
  const [sheet, setSheet] = useState(() => loadSheet() ?? createEmptySheet())
  const [view, setView] = useState('edit') // phones show one view at a time
  const [saveState, setSaveState] = useState('saved')
  const [undo, setUndo] = useState(null)
  const undoTimer = useRef(null)
  // Opened from a share link? Then show that sheet read-only instead of the editor.
  const [shared, setShared] = useState(() => readSharedFromHash())

  // Save after every change. React runs this after the screen updates,
  // whenever `sheet` is a different object from last time.
  useEffect(() => {
    setSaveState(saveSheet(sheet) ? 'saved' : 'failed')
  }, [sheet])

  // --- Shoot day -----------------------------------------------------------
  function updateDay(field, value) {
    setSheet((current) => ({ ...current, [field]: value }))
  }

  // --- Scenes and cast -----------------------------------------------------
  // `list` is 'scenes' or 'cast'. We always build new arrays instead of
  // changing the old ones, which is how React notices that something changed.
  function addRow(list, values) {
    const row = { id: createId(), ...values }
    setSheet((current) => ({ ...current, [list]: [...current[list], row] }))
    return row.id
  }

  function updateRow(list, id, values) {
    setSheet((current) => ({
      ...current,
      [list]: current[list].map((row) => (row.id === id ? { ...row, ...values } : row)),
    }))
  }

  function deleteRow(list, row, label) {
    setSheet((current) => ({ ...current, [list]: current[list].filter((r) => r.id !== row.id) }))
    offerUndo(`${label} deleted`, () =>
      setSheet((current) => ({ ...current, [list]: [...current[list], row] })),
    )
  }

  // --- Whole sheet ---------------------------------------------------------
  function loadSample() {
    if (hasContent(sheet) && !window.confirm('Replace your current sheet with the sample day?')) return
    const previous = sheet
    setSheet(createSampleSheet())
    setView('sheet')
    if (hasContent(previous)) offerUndo('Sample day loaded', () => setSheet(previous))
  }

  // The AI helper hands over what it found only after you press "Add".
  function addFound(found) {
    const previous = sheet
    setSheet((current) => mergeFound(current, found))
    offerUndo('Added from your notes', () => setSheet(previous))
  }

  function startOver() {
    if (!window.confirm('Clear the whole sheet and start again?')) return
    const previous = sheet
    setSheet(createEmptySheet())
    offerUndo('Sheet cleared', () => setSheet(previous))
  }

  function offerUndo(message, restore) {
    clearTimeout(undoTimer.current)
    setUndo({ key: Date.now(), message, restore })
    undoTimer.current = setTimeout(() => setUndo(null), UNDO_SECONDS * 1000)
  }

  // A short notice with no Undo button, e.g. "Link copied".
  function notify(message) {
    offerUndo(message, null)
  }

  // --- Shared links --------------------------------------------------------
  function leaveSharedView() {
    // Drop the "#s=..." from the address so a refresh opens the editor.
    window.history.replaceState(null, '', window.location.pathname)
    setShared({ status: 'none' })
  }

  function makeCopyOfShared() {
    if (hasContent(sheet) && !window.confirm('Replace your own sheet with this shared one?')) return
    setSheet(shared.sheet)
    leaveSharedView()
  }

  function handleUndo() {
    undo?.restore()
    clearTimeout(undoTimer.current)
    setUndo(null)
  }

  if (shared.status !== 'none') {
    return (
      <MotionConfig reducedMotion="user">
        <SharedView shared={shared} onMakeCopy={makeCopyOfShared} onLeave={leaveSharedView} />
      </MotionConfig>
    )
  }

  return (
    // reducedMotion="user": if the phone is set to reduce motion, motion skips
    // the movement animations for this whole app.
    <MotionConfig reducedMotion="user">
      <div className="app">
        <Header view={view} onViewChange={setView} saveState={saveState} />

        <main className="workspace" data-view={view}>
          <div className="pane pane--edit">
            <div className="editor-tools">
              <button type="button" className="button button--quiet" onClick={loadSample}>
                Load sample day
              </button>
              {hasContent(sheet) && (
                <button type="button" className="button button--quiet" onClick={startOver}>
                  Start over
                </button>
              )}
            </div>

            <AiHelper onAdd={addFound} />

            <ShootDayForm sheet={sheet} onChange={updateDay} />

            <EntrySection
              id="scenes"
              title="Scenes"
              items={sortScenes(sheet.scenes)}
              fields={SCENE_FIELDS}
              validate={validateScene}
              describe={(scene) => ({
                time: scene.time,
                primary: `Sc ${scene.number}`,
                secondary: scene.description,
              })}
              addLabel="Add scene"
              emptyText="No scenes yet. Add the first one below."
              onAdd={(values) => addRow('scenes', values)}
              onUpdate={(id, values) => updateRow('scenes', id, values)}
              onDelete={(scene) => deleteRow('scenes', scene, `Scene ${scene.number}`)}
            />

            <EntrySection
              id="cast"
              title="Cast"
              items={sortCast(sheet.cast)}
              fields={CAST_FIELDS}
              validate={validateCast}
              describe={(member) => ({
                time: member.callTime,
                primary: member.name,
                secondary: member.character && `as ${member.character}`,
              })}
              addLabel="Add cast"
              emptyText="No cast yet. Add who needs to be called."
              onAdd={(values) => addRow('cast', values)}
              onUpdate={(id, values) => updateRow('cast', id, values)}
              onDelete={(member) => deleteRow('cast', member, member.name)}
            />
          </div>

          <div className="pane pane--sheet">
            {hasContent(sheet) && <SheetActions sheet={sheet} onNotify={notify} />}
            <CallSheet sheet={sheet} onLoadSample={loadSample} />
          </div>
        </main>

        <footer className="credit">
          A take-home for Pauly Jr Pictures · built by Swaraj Mandre
        </footer>

        <UndoToast undo={undo} onUndo={handleUndo} />
      </div>
    </MotionConfig>
  )
}

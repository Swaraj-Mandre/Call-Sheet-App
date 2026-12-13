import { useState } from 'react'
import { motion } from 'motion/react'
import Icon from './Icon.jsx'
import AiMark from './AiMark.jsx'
import { findRowsInText } from '../lib/api.js'
import { formatDate, formatTime } from '../lib/time.js'

const MAX_CHARS = 4000

const EXAMPLE = `Monsoon Express, day 12 - 14 Dec, Fort Kochi beach. General call 6am.
Sc 12 jetty wide, Arjun waiting - 6:45am
Sc 12A sunrise chase along the nets 6.45
Sc 14 tea shop, Meera finds the letter, after breakfast ~10:30
Cast: Rahul Menon (Arjun) 5.30am, Anjali Nair as Meera 5:45, Divya Pillai - tea shop owner - 9am`

// Paste messy notes -> the AI finds scenes and cast -> you see exactly what
// it found -> only "Add to sheet" changes anything. The person checks the
// AI's work before it lands, the same way the team checks AI-written code.
export default function AiHelper({ onAdd }) {
  const [isOpen, setIsOpen] = useState(false)
  const [notes, setNotes] = useState('')
  const [status, setStatus] = useState('idle') // idle | loading | found | error
  const [found, setFound] = useState(null)
  const [error, setError] = useState('')

  async function handleFind() {
    if (!notes.trim()) {
      setError('Paste your notes first.')
      setStatus('error')
      return
    }
    setStatus('loading')
    setError('')
    try {
      setFound(await findRowsInText(notes))
      setStatus('found')
    } catch (problem) {
      setError(problem.message)
      setStatus('error')
    }
  }

  function handleAdd() {
    onAdd(found)
    setNotes('')
    setFound(null)
    setStatus('idle')
    setIsOpen(false)
  }

  if (!isOpen) {
    return (
      <button type="button" className="ai-launch" onClick={() => setIsOpen(true)}>
        <span className="ai-launch-icon">
          <AiMark size={20} />
        </span>
        <span>
          <strong>Have a scene list already?</strong>
          <span>Paste it and AI fills in the sheet for you.</span>
        </span>
      </button>
    )
  }

  const nothingFound = found && !found.scenes.length && !found.cast.length && !dayFacts(found).length

  return (
    <section className="panel ai-panel" aria-labelledby="ai-heading">
      <div className="panel-head">
        <span className="ai-badge">
          <AiMark size={16} />
        </span>
        <h2 id="ai-heading">Fill from your notes</h2>
        <button type="button" className="link-button" onClick={() => setIsOpen(false)}>
          Close
        </button>
      </div>

      {status !== 'found' && (
        <>
          <textarea
            className="ai-notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder={'Sc 12 jetty, Arjun waiting - 6:45am\nCast: Anjali Nair as Meera 5:45 ...'}
            maxLength={MAX_CHARS}
            rows={6}
            disabled={status === 'loading'}
            aria-label="Your notes"
          />
          <div className="ai-row">
            <button type="button" className="link-button" onClick={() => setNotes(EXAMPLE)}>
              Try an example
            </button>
            <span className="char-count">
              {notes.length} / {MAX_CHARS}
            </span>
          </div>

          {status === 'error' && (
            <p className="ai-error" role="alert">
              {error}
            </p>
          )}

          {status === 'loading' ? (
            <div className="skeleton-list" aria-label="Reading your notes">
              {[0, 1, 2].map((i) => (
                <div key={i} className="skeleton-row" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          ) : (
            <button type="button" className="button button--primary button--wide" onClick={handleFind}>
              <AiMark size={18} /> Find scenes and cast
            </button>
          )}
        </>
      )}

      {status === 'found' && (
        <div className="ai-results">
          {nothingFound ? (
            <p className="empty-note">No scenes or cast found in that text. Try adding times and scene numbers.</p>
          ) : (
            <>
              <p className="ai-summary">
                Found <strong>{found.scenes.length}</strong> scenes and <strong>{found.cast.length}</strong> cast.
                Check them, then add.
              </p>
              <ul className="found-list">
                {dayFacts(found).map(([label, value], index) => (
                  <FoundRow key={label} index={index} time="" title={label} detail={value} />
                ))}
                {found.scenes.map((scene, index) => (
                  <FoundRow
                    key={`s${index}`}
                    index={index}
                    time={scene.time}
                    title={`Sc ${scene.number || '?'}`}
                    detail={scene.description}
                  />
                ))}
                {found.cast.map((member, index) => (
                  <FoundRow
                    key={`c${index}`}
                    index={found.scenes.length + index}
                    time={member.callTime}
                    title={member.name}
                    detail={member.character && `as ${member.character}`}
                  />
                ))}
              </ul>
              <p className="fine-print">Shoot-day details only fill boxes that are still empty.</p>
            </>
          )}
          <div className="form-actions">
            <button type="button" className="button button--quiet" onClick={() => setStatus('idle')}>
              Back to notes
            </button>
            {!nothingFound && (
              <button type="button" className="button button--primary" onClick={handleAdd}>
                <Icon name="check" /> Add to sheet
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

// Results drop in one after another, a beat apart, so the eye can follow.
function FoundRow({ index, time, title, detail }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.2 }}
    >
      <span className="entry-time">{formatTime(time)}</span>
      <span className="entry-text">
        <strong>{title}</strong>
        {detail && <span>{detail}</span>}
      </span>
    </motion.li>
  )
}

function dayFacts(found) {
  return [
    ['Production', found.title],
    ['Date', formatDate(found.date)],
    ['Location', found.location],
    ['General call', formatTime(found.generalCall)],
  ].filter(([, value]) => value)
}

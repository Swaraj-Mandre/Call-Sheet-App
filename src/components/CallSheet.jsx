import { AnimatePresence, motion } from 'motion/react'
import Icon from './Icon.jsx'
import { formatDate, formatTime } from '../lib/time.js'
import { hasContent, sortCast, sortScenes } from '../lib/sheet.js'

// The finished, read-only call sheet: what cast and crew open on their phone.
// Order on the page follows the questions people arrive with:
//   1. When and where?   -> the black hero card at the top
//   2. When am I called? -> cast calls, name on the left, time on the right
//   3. What are we shooting, when? -> the scenes timeline
export default function CallSheet({ sheet, onLoadSample }) {
  if (!hasContent(sheet)) {
    return (
      <div className="sheet-empty">
        <p className="sheet-empty-title">Your call sheet appears here</p>
        <p>Fill in the shoot day, or see a finished one first.</p>
        {onLoadSample && (
          <button type="button" className="button button--primary" onClick={onLoadSample}>
            Load a sample shoot day
          </button>
        )}
      </div>
    )
  }

  const scenes = sortScenes(sheet.scenes)
  const cast = sortCast(sheet.cast)

  return (
    <article className="sheet" aria-label="Call sheet">
      <header className="sheet-hero">
        <div className="stripes" aria-hidden="true" />
        {/* On wide screens the hero splits: the call time on the left,
            date and place on the right. On phones they stack. */}
        <div className="hero-main">
          <p className="hero-title">{sheet.title || 'Untitled production'}</p>
          <p className="hero-label">General call</p>
          <p className="hero-time">{formatTime(sheet.generalCall) || 'Time to be set'}</p>
        </div>

        <dl className="hero-facts">
          <div>
            <dt>Date</dt>
            <dd>{formatDate(sheet.date) || 'Date to be set'}</dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>
              {sheet.location ? (
                <a href={mapsLink(sheet.location)} target="_blank" rel="noreferrer">
                  <Icon name="pin" size={16} /> {sheet.location}
                </a>
              ) : (
                'Location to be set'
              )}
            </dd>
          </div>
        </dl>
      </header>

      {/* Phones: cast then scenes, one under the other.
          Laptops: scenes and cast side by side, so the whole day fits on screen. */}
      <div className="sheet-body">
      <section className="sheet-section sheet-section--cast" aria-labelledby="sheet-cast">
        <h3 id="sheet-cast">Cast calls</h3>
        {cast.length === 0 ? (
          <p className="empty-note">No cast added yet.</p>
        ) : (
          <ul className="cast-calls">
            <AnimatePresence initial={false}>
              {cast.map((member) => (
                <motion.li key={member.id} layout exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <span className="cast-who">
                    <strong>{member.name}</strong>
                    {member.character && <span>as {member.character}</span>}
                  </span>
                  <span className="cast-time">{formatTime(member.callTime)}</span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </section>

      <section className="sheet-section sheet-section--scenes" aria-labelledby="sheet-scenes">
        <h3 id="sheet-scenes">Scenes</h3>
        {scenes.length === 0 ? (
          <p className="empty-note">No scenes added yet.</p>
        ) : (
          <ol className="timeline">
            <AnimatePresence initial={false}>
              {scenes.map((scene) => (
                <motion.li key={scene.id} layout exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <span className="timeline-time">{formatTime(scene.time)}</span>
                  <span className="timeline-body">
                    <span className="scene-badge">Sc {scene.number}</span>
                    <span>{scene.description}</span>
                  </span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        )}
      </section>
      </div>

      <footer className="sheet-footer">
        {sheet.scenes.length} scenes · {sheet.cast.length} cast · Made with Call Sheet
      </footer>
    </article>
  )
}

// Google's documented "search" map link: opens the Maps app on phones.
function mapsLink(place) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`
}

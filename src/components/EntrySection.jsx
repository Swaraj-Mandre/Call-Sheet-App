import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import EntryForm from './EntryForm.jsx'
import Icon from './Icon.jsx'
import { formatTime } from '../lib/time.js'

// A titled list (Scenes or Cast) with add, edit and delete.
// The list is always shown sorted by time. When you save a row whose time
// changed, it slides to its new place instead of jumping there: the `layout`
// prop from motion measures where each row was and where it is now, and
// animates the difference. That movement is how you *see* the sorting.
export default function EntrySection({
  id,
  title,
  items,
  fields,
  validate,
  describe,
  addLabel,
  emptyText,
  onAdd,
  onUpdate,
  onDelete,
}) {
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [highlightId, setHighlightId] = useState(null)

  // Briefly mark a row in yellow after it is saved, so the eye can follow it.
  function flash(rowId) {
    setHighlightId(rowId)
    setTimeout(() => setHighlightId((current) => (current === rowId ? null : current)), 1200)
  }

  return (
    <section className="panel" aria-labelledby={`${id}-heading`}>
      <div className="panel-head">
        <h2 id={`${id}-heading`}>{title}</h2>
        <span className="count" aria-label={`${items.length} ${title.toLowerCase()}`}>
          {items.length}
        </span>
      </div>

      {items.length === 0 && !isAdding && <p className="empty-note">{emptyText}</p>}

      <ul className="entry-list">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((item) => {
            const { time, primary, secondary } = describe(item)
            return (
              <motion.li
                key={item.id}
                layout
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                className={`entry ${highlightId === item.id ? 'entry--flash' : ''}`}
              >
                {editingId === item.id ? (
                  <EntryForm
                    fields={fields}
                    initialValues={item}
                    validate={validate}
                    submitLabel="Save"
                    onCancel={() => setEditingId(null)}
                    onSubmit={(values) => {
                      onUpdate(item.id, values)
                      setEditingId(null)
                      flash(item.id)
                    }}
                  />
                ) : (
                  <div className="entry-row">
                    <span className="entry-time">{formatTime(time) || '--:--'}</span>
                    <span className="entry-text">
                      <strong>{primary}</strong>
                      {secondary && <span>{secondary}</span>}
                    </span>
                    <span className="entry-actions">
                      <button
                        type="button"
                        className="icon-button"
                        onClick={() => setEditingId(item.id)}
                        aria-label={`Edit ${primary}`}
                      >
                        <Icon name="edit" />
                      </button>
                      <button
                        type="button"
                        className="icon-button icon-button--danger"
                        onClick={() => onDelete(item)}
                        aria-label={`Delete ${primary}`}
                      >
                        <Icon name="trash" />
                      </button>
                    </span>
                  </div>
                )}
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>

      {isAdding ? (
        <div className="entry entry--new">
          <EntryForm
            fields={fields}
            validate={validate}
            submitLabel={addLabel}
            onCancel={() => setIsAdding(false)}
            onSubmit={(values) => {
              const newId = onAdd(values)
              setIsAdding(false)
              flash(newId)
            }}
          />
        </div>
      ) : (
        <button type="button" className="add-button" onClick={() => setIsAdding(true)}>
          <Icon name="plus" /> {addLabel}
        </button>
      )}
    </section>
  )
}

import { AnimatePresence, motion } from 'motion/react'

// After a delete we don't ask "Are you sure?" first. We just do it and offer
// Undo for a few seconds. It is faster, and a mistake costs one tap to fix.
export default function UndoToast({ undo, onUndo }) {
  return (
    <div className="toast-area" aria-live="polite">
      <AnimatePresence>
        {undo && (
          <motion.div
            key={undo.key}
            className="toast"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
          >
            <span>{undo.message}</span>
            {/* Plain notices (like "Link copied") have nothing to undo. */}
            {undo.restore && (
              <button type="button" onClick={onUndo}>
                Undo
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

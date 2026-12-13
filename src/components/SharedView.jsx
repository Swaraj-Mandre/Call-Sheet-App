import ClapperMark from './ClapperMark.jsx'
import CallSheet from './CallSheet.jsx'
import Icon from './Icon.jsx'

// What someone sees when they open a shared link: just the sheet, read-only,
// with Print, and an option to copy it into their own editor. A damaged link
// gets a plain explanation instead of a blank or broken page.
export default function SharedView({ shared, onMakeCopy, onLeave }) {
  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <ClapperMark />
          <div>
            <p className="brand-name">Call Sheet</p>
            <p className="save-state save-state--shared">Shared with you · read-only</p>
          </div>
        </div>
      </header>

      <main className="workspace workspace--single">
        {shared.status === 'broken' ? (
          <div className="sheet-empty">
            <p className="sheet-empty-title">This link is damaged</p>
            <p>Part of it may have been cut off when it was sent. Ask for the link again.</p>
            <button type="button" className="button button--primary" onClick={onLeave}>
              Make your own sheet
            </button>
          </div>
        ) : (
          <>
            <div className="sheet-actions">
              <button type="button" className="button button--quiet" onClick={onMakeCopy}>
                Edit a copy
              </button>
              <button type="button" className="button button--primary" onClick={() => window.print()}>
                <Icon name="print" /> Print
              </button>
            </div>
            <CallSheet sheet={shared.sheet} />
          </>
        )}
      </main>

      <footer className="credit">A take-home for Pauly Jr Pictures · built by Swaraj Mandre</footer>
    </div>
  )
}

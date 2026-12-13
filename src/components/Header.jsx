import ClapperMark from './ClapperMark.jsx'

// Top bar: the mark and name on the left, and on phones a two-way switch
// between editing and the finished sheet. On laptops both are on screen
// side by side, so the CSS hides the switch there.
export default function Header({ view, onViewChange, saveState }) {
  return (
    <header className="topbar">
      <div className="brand">
        <ClapperMark />
        <div>
          <p className="brand-name">Call Sheet</p>
          <p className={`save-state save-state--${saveState}`} role="status">
            {saveState === 'failed' ? 'Not saved on this device' : 'Saved on this device'}
          </p>
        </div>
      </div>

      <div className="view-switch" role="tablist" aria-label="Choose a view">
        {[
          ['edit', 'Edit'],
          ['sheet', 'Sheet'],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={view === value}
            className={view === value ? 'is-active' : ''}
            onClick={() => onViewChange(value)}
          >
            {label}
          </button>
        ))}
      </div>
    </header>
  )
}

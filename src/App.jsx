import { formatTime } from './lib/time.js'

// M0: a placeholder page. It proves the whole chain works (React renders,
// our own logic runs, Vercel deploys) before we build real screens.
// The editor, the call sheet view and the AI helper replace this next.
export default function App() {
  return (
    <main className="page">
      <header>
        <p className="eyebrow">Shoot day</p>
        <h1>Call Sheet</h1>
      </header>

      <section className="card">
        <p>Setting up. The editor and the sheet come next.</p>
        <p className="muted">
          Quick check that our time code runs: 18:45 shows as{' '}
          <strong>{formatTime('18:45')}</strong>
        </p>
      </section>
    </main>
  )
}

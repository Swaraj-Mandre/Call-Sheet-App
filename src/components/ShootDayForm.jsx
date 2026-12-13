// The four facts every call sheet starts with. Each input writes straight
// back to the sheet (a "controlled" input: React state is the single source
// of truth, the input only shows it), so the preview updates as you type.
export default function ShootDayForm({ sheet, onChange }) {
  const field = (name) => ({
    id: `day-${name}`,
    value: sheet[name],
    onChange: (event) => onChange(name, event.target.value),
  })

  return (
    <section className="panel" aria-labelledby="shoot-day-heading">
      <div className="panel-head">
        <h2 id="shoot-day-heading">Shoot day</h2>
      </div>

      <div className="form-grid">
        <label className="field field--full" htmlFor="day-title">
          <span>Production</span>
          <input {...field('title')} placeholder="Film or episode name" autoComplete="off" />
        </label>

        <label className="field" htmlFor="day-date">
          <span>Date</span>
          <input {...field('date')} type="date" />
        </label>

        <label className="field" htmlFor="day-generalCall">
          <span>General call</span>
          <input {...field('generalCall')} type="time" />
        </label>

        <label className="field field--full" htmlFor="day-location">
          <span>Location</span>
          <input {...field('location')} placeholder="Where everyone meets" autoComplete="off" />
        </label>
      </div>
    </section>
  )
}

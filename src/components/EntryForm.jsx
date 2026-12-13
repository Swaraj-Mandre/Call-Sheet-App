import { useEffect, useRef, useState } from 'react'

// One small form used for both scenes and cast, for adding and for editing.
// What it shows comes from the `fields` list it is given, e.g.
//   [{ name: 'number', label: 'Scene', placeholder: '12A' }, ...]
// so the two sections share all the behaviour and only differ in config.
export default function EntryForm({ fields, initialValues, validate, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => blankValues(fields, initialValues))
  const [errors, setErrors] = useState({})
  const firstInput = useRef(null)

  // Put the cursor in the first box as soon as the form opens.
  useEffect(() => {
    firstInput.current?.focus()
  }, [])

  function update(name, value) {
    setValues((current) => ({ ...current, [name]: value }))
    // Clear a field's error as soon as the person starts fixing it.
    if (errors[name]) setErrors(({ [name]: _fixed, ...rest }) => rest)
  }

  function handleSubmit(event) {
    event.preventDefault() // stop the browser reloading the page
    const found = validate(values)
    if (Object.keys(found).length > 0) {
      setErrors(found)
      return
    }
    onSubmit(trimAll(values))
  }

  return (
    <form
      className="entry-form"
      onSubmit={handleSubmit}
      onKeyDown={(event) => event.key === 'Escape' && onCancel()}
      noValidate
    >
      <div className="form-grid">
        {fields.map((field, index) => (
          <label key={field.name} className={`field ${field.wide ? 'field--full' : ''}`}>
            <span>
              {field.label}
              {field.optional && <em> (optional)</em>}
            </span>
            <input
              ref={index === 0 ? firstInput : undefined}
              type={field.type || 'text'}
              value={values[field.name]}
              placeholder={field.placeholder}
              onChange={(event) => update(field.name, event.target.value)}
              aria-invalid={Boolean(errors[field.name])}
              autoComplete="off"
            />
            {errors[field.name] && <small className="field-error">{errors[field.name]}</small>}
          </label>
        ))}
      </div>

      <div className="form-actions">
        <button type="button" className="button button--quiet" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="button button--primary">
          {submitLabel}
        </button>
      </div>
    </form>
  )
}

function blankValues(fields, initialValues = {}) {
  return Object.fromEntries(fields.map((field) => [field.name, initialValues[field.name] ?? '']))
}

function trimAll(values) {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]),
  )
}

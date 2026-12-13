// The browser side of the AI helper: send the pasted notes to our own
// server function and hand back what it found. The browser never talks to
// Groq directly, because that would put the API key in the page.
export async function findRowsInText(text) {
  let response
  try {
    response = await fetch('/api/parse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    })
  } catch {
    throw new Error('No connection. Check your internet and try again.')
  }

  // Our function always answers with JSON: the rows, or { error }.
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(body.error || 'Something went wrong. Try again.')
  }
  return body
}

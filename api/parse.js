import { handleParse } from '../server/parse.js'

// Vercel turns every file in /api into a server function. This one answers
// POST /api/parse. The API key comes from Vercel's environment variables, so
// it never reaches the browser or the GitHub repo.
export async function POST(request) {
  return handleParse(request, { apiKey: process.env.GROQ_API_KEY })
}

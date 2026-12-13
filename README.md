# Call Sheet App

A tiny call sheet for a film shoot: enter the shoot day, add scenes and cast, and get a clean sheet anyone can open on their phone, in time order.

> Work in progress. The live link, screenshots and full notes will be added here as the app is built.

## Run it locally
You need Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev      # opens on http://localhost:5173
npm test         # runs the tests once
npm run build    # production build into dist/
```

## Stack
- React + Vite (JavaScript), plain CSS
- Saved in the browser (`localStorage`), no sign-in
- Vercel for hosting, plus one server function for the AI helper
- Vitest for tests

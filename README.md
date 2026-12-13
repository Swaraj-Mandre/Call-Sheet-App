# Call Sheet

A tiny call sheet for a film shoot. Enter the shoot day, add scenes and cast, and get a clean sheet anyone can open on their phone, in time order.

**Live:** https://call-sheet-paulyjr.vercel.app

Built as a take-home task for Pauly Jr Pictures. This is not an official Pauly Jr product.

![Laptop: the editor beside the finished call sheet](docs/screenshots/4-laptop.png)

<p>
  <img src="docs/screenshots/1-phone-editor.jpeg" width="230" alt="Phone: the shoot day form and the AI helper">
  <img src="docs/screenshots/2-phone-scenes-cast.jpeg" width="230" alt="Phone: adding scenes and cast">
  <img src="docs/screenshots/3-phone-sheet.jpeg" width="230" alt="Phone: the Sheet tab before anything is added">
</p>

## What it does
- **Shoot day:** production name, date, location and general call time.
- **Scenes and cast:** add, edit and delete them. Both lists sort themselves by time as you type. Scenes at the same time are sorted by scene number, so 12 comes before 12A.
- **The sheet:** a phone-first layout. The general call is the biggest thing on the screen, then cast calls, then the scene timeline. The location opens in Google Maps.
- **Saves itself** in the browser. No sign-in, and a refresh loses nothing. Deleting shows an Undo for a few seconds.
- **AI helper:** paste a scene list as plain text. It shows what it found, and only **Add to sheet** changes anything.
- **Share:** sends a link through the phone's share menu, or copies it. The whole sheet travels inside the link, so nothing is stored on a server. The person opening it gets a read-only sheet with Print and "Edit a copy".
- **Print:** prints just the sheet, in black on white.
- **Laptop:** the editor and a live sheet side by side. **Phone:** an Edit / Sheet switch.
- Follows the device's dark mode and its "reduce motion" setting.

## How it's built
```
Browser (React)  ──>  localStorage            (saving, no server)
      │
      └── /api/parse  (Vercel Function)  ──>  Groq, gpt-oss-20b, strict JSON schema
```
- **React + Vite**, in plain JavaScript and plain CSS. The data is small, and the time it would take to set up TypeScript went into checking data at the three places it enters instead: saved data, AI answers and shared links all pass through `normaliseSheet`.
- **Times** are stored as 24-hour `"HH:MM"` text, so sorting is a plain text comparison. Missing times sort last.
- **The AI key never reaches the browser.** The page calls our own `/api/parse`, which checks the request (POST only, not empty, 4,000 characters at most), calls Groq with a strict JSON schema, then **checks the answer again in our own code** before sending it back.
- **No database**, on purpose. The task said browser saving is fine, and the share link covers "send it to the crew". Syncing across devices is in What's next.

| Folder | What's in it |
|---|---|
| `src/lib/` | The logic, with no React: time, sorting, checks, storage, share link |
| `src/components/` | The screens |
| `server/parse.js` | The AI helper's server logic, shared by Vercel and the dev server |
| `api/parse.js` | The Vercel Function (three lines; it calls `server/parse.js`) |

## Run it locally
You need Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev      # http://localhost:5173, with /api/parse included
npm test         # 46 tests
npm run build
```

The AI helper needs a free Groq key. Create a `.env` file containing `GROQ_API_KEY=your-key`. Git ignores this file. Without a key, everything else works, and the helper says it isn't set up.

## Tests
46 tests with Vitest. They cover time reading and formatting (including "6.45am" and "12am"), sorting, the checks on rows, the storage round trip (including damaged data and a full storage), the share link (including Malayalam text and cut-off links), and the AI route against a fake Groq: bad requests, a busy service, an unreadable answer, and Groq being unreachable.

## How I used AI
- **Claude Code (Claude Opus):** planning, research, and most of the code. The frontend, the design and the CSS were built with it entirely, and I say that openly. I reviewed what it wrote, tested it in the browser and on a phone, and made the decisions: the stack, no database, a link instead of a server for sharing, and Groq for the helper.
- **Groq `openai/gpt-oss-20b`:** the model inside the app's AI helper.
- **One thing I fixed by hand:** while testing the helper with real notes, I found that "Monsoon Express, day 12 - 14 Dec" came back dated **12 Dec**, and "Shoot day 3" became the production title. The model was reading the shooting-day count as a date or a title. I added a rule to the model instructions in `server/parse.js`, then reran the same notes: 4 runs out of 4 were correct.

## What I cut, and what's next
- **Cut:** accounts and syncing across devices, crew departments beyond cast, multiple shoot days, editing the AI's results inside the preview, and a custom font.
- **Next:** crew departments (camera, art, makeup) with their own call times; weather and sunrise for the location; a sheet that updates live for the crew, which needs a small backend; a PDF export; and Malayalam labels.

## Time
About __ hours.

# Call Sheet

A tiny call sheet for a film shoot. Enter the shoot day, add scenes and cast, and get a clean sheet anyone can open on their phone, in time order.

**Live:** https://call-sheet-paulyjr.vercel.app

![Laptop: the editor beside the finished call sheet](docs/screenshots/4-laptop.png)

<p>
  <img src="docs/screenshots/1-phone-editor.jpeg" width="230" alt="Phone: the shoot day form and the AI helper">
  <img src="docs/screenshots/2-phone-scenes-cast.jpeg" width="230" alt="Phone: adding scenes and cast">
  <img src="docs/screenshots/3-phone-sheet.jpeg" width="230" alt="Phone: the Sheet tab before anything is added">
</p>

## What it does
- **Shoot day:** production name, date, location and general call time.
- **Scenes and cast:** add, edit and delete them. Both lists sort themselves by time.
- **The sheet:** phone-first. The general call is the biggest thing on screen, then cast calls, then the scene timeline.
- **Saves itself** in the browser. No sign-in, and deleting shows an Undo.
- **AI helper:** paste a scene list as plain text. It shows what it found, and only **Add to sheet** changes anything.
- **Share and print:** the whole sheet travels inside the link, so nothing is stored on a server. Print gives a clean black-on-white page.
- Phone and laptop layouts, and it follows the device's dark mode.

## Tech stack
| Tool | Used for |
|---|---|
| React + Vite (JavaScript) | The app |
| Plain CSS | Design, phone and laptop layouts, dark mode, print |
| Motion | Small animations when rows move or get added |
| localStorage | Saving in the browser, no database |
| Vercel | Hosting, plus one server function for the AI helper |
| Groq (`gpt-oss-20b`) | Reading pasted notes into scenes and cast |
| Vitest | Automated tests |

## AI use walkthrough
- **Claude Code (Opus):** I used it to build the app. I already knew which tech stack I wanted, so I gave it the stack above, and let it advise me as we went. Some parts of the stack were improved after proper research, including Reddit threads and official docs.
- **Groq `gpt-oss-20b`:** the model inside the app's AI helper.

## Time
About 2.5 hours (150 minutes).

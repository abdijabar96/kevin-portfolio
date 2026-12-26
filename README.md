Oriango Kevin Onyoni - Laboratory Manager and Head of Quality Assurance.

Agent-cursor portfolio website (static HTML, CSS and a small build script).

## Run locally

Open `index.html` directly, or run `node build.mjs` and serve `dist/`.
The build fetches `agents.js` (unchanged) from visionpictures.net and checks its sha256.

## Deploy

Vercel: build command `node build.mjs`, output directory `dist`.

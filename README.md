Oriango Kevin Onyoni - Laboratory Manager and Head of Quality Assurance.

Agent-cursor portfolio website (static HTML, CSS and a small build script).

## Layout

- `assets/` - SVG illustrations and the Galaxy Hospital logo
- `src/` - source parts for `index.html` and the portrait photo `kevin-photo.webp`
- `build.mjs` - builds the site into `dist/`, fetching `agents.js` (unchanged) from visionpictures.net and checking its sha256

## Run locally

Run `node build.mjs` and open `dist/index.html`.

## Deploy

Vercel: build command `node build.mjs`, output directory `dist`.

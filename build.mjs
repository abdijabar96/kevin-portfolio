// Build the static site into dist/ for Vercel.
// - copies assets/, rebuilds index.html and the portrait photo from the parts in src/
// - rebuilds assets/kevin-photo.webp from the base64 parts in src/
// - fetches agents.js from its official source and checks its sha256
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const dist = path.join(root, 'dist');
const AGENTS_URL = 'https://visionpictures.net/free/agent-cursors/agents.js';
const AGENTS_SHA = '116e71e397967d36ba4cf0971cc3d49ba7d4d96a8bce1d86daaf1ef7d4f36ca7';
const PHOTO_PARTS = ['src/photo.b64.1', 'src/photo.b64.2', 'src/photo.b64.3'];
const LOGO_PARTS = ['src/logo.b64.1', 'src/logo.b64.2'];
const PHOTO_SHA = 'c20b84a9ba1eb2b6d14ebad0068b892740435d9dcaef95fadc7fc3af0e7c4a3d';
const LOGO_SHA = '2faba444d99f1bac7640c1bcd9a3e010f4314c4498dad1ee6423bb476aaf73ff';
const INDEX_PARTS = ['src/index.part1', 'src/index.part2', 'src/index.part3'];
const INDEX_SHA = 'd381edf10eeab1bc909a28209b27a65c95e8a2203154ce464de607d905b997f7';

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(path.join(dist, 'assets'), { recursive: true });

// index.html from its parts
const index = Buffer.concat(INDEX_PARTS.map((p) => fs.readFileSync(path.join(root, p))));
if (sha256(index) !== INDEX_SHA) throw new Error('index.html sha256 mismatch');
fs.writeFileSync(path.join(dist, 'index.html'), index);

// assets
for (const name of fs.readdirSync(path.join(root, 'assets'))) {
  fs.copyFileSync(path.join(root, 'assets', name), path.join(dist, 'assets', name));
}

// portrait photo and Galaxy Hospital logo from base64 parts
const readB64 = (parts) =>
  Buffer.from(parts.map((p) => fs.readFileSync(path.join(root, p), 'utf8')).join('').replace(/\s+/g, ''), 'base64');
const photo = readB64(PHOTO_PARTS);
if (sha256(photo) !== PHOTO_SHA) throw new Error('kevin-photo.webp sha256 mismatch');
fs.writeFileSync(path.join(dist, 'assets', 'kevin-photo.webp'), photo);
console.log('kevin-photo.webp', photo.length, 'bytes');
const logo = readB64(LOGO_PARTS);
if (sha256(logo) !== LOGO_SHA) throw new Error('galaxy-logo.png sha256 mismatch');
fs.writeFileSync(path.join(dist, 'assets', 'galaxy-logo.png'), logo);
console.log('galaxy-logo.png', logo.length, 'bytes');

// agents.js from the official source, unchanged
const res = await fetch(AGENTS_URL);
if (!res.ok) throw new Error('agents.js download failed: HTTP ' + res.status);
const agents = Buffer.from(await res.arrayBuffer());
if (sha256(agents) !== AGENTS_SHA) throw new Error('agents.js sha256 mismatch');
fs.writeFileSync(path.join(dist, 'agents.js'), agents);
console.log('agents.js', agents.length, 'bytes sha256', sha256(agents));

console.log('build done');

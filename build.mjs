// Build the static site into dist/ for Vercel.
// - copies assets/, rebuilds index.html and the portrait photo from the parts in src/
// - fetches agents.js from its official source and checks its sha256
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const dist = path.join(root, 'dist');
const AGENTS_URL = 'https://visionpictures.net/free/agent-cursors/agents.js';
const AGENTS_SHA = '116e71e397967d36ba4cf0971cc3d49ba7d4d96a8bce1d86daaf1ef7d4f36ca7';
const PHOTO_PARTS = ['src/photo.b64.1', 'src/photo.b64.2', 'src/photo.b64.3'];
const INDEX_PARTS = ['src/index.part1', 'src/index.part2'];
const INDEX_SHA = 'c430b7aad747a0688678187fe884d0070671959a37d5bbe973b7ee15a69519e3';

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

// portrait photo from base64 parts
const photoB64 = PHOTO_PARTS.map((p) => fs.readFileSync(path.join(root, p), 'utf8').trim()).join('');
const photo = Buffer.from(photoB64, 'base64');
if (!photo.length) throw new Error('photo parts did not decode');
fs.writeFileSync(path.join(dist, 'assets', 'kevin-photo.webp'), photo);
console.log('kevin-photo.webp', photo.length, 'bytes sha256', sha256(photo));

// agents.js from the official source, unchanged
const res = await fetch(AGENTS_URL);
if (!res.ok) throw new Error('agents.js download failed: HTTP ' + res.status);
const agents = Buffer.from(await res.arrayBuffer());
if (sha256(agents) !== AGENTS_SHA) throw new Error('agents.js sha256 mismatch');
fs.writeFileSync(path.join(dist, 'agents.js'), agents);
console.log('agents.js', agents.length, 'bytes sha256', sha256(agents));

console.log('build done');

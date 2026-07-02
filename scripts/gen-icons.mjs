// Generates PWA icons from an inline SVG using sharp.
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'

const svg = (pad = 0) => `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#7C3AED"/>
      <stop offset="100%" stop-color="#EC4899"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="${pad ? 0 : 110}" fill="url(#g)"/>
  <g transform="translate(256 250) scale(${pad ? 0.72 : 1}) translate(-256 -250)">
    <rect x="196" y="90" width="120" height="200" rx="60" fill="#fff"/>
    <path d="M146 250 a110 110 0 0 0 220 0" fill="none" stroke="#fff" stroke-width="34" stroke-linecap="round"/>
    <rect x="238" y="368" width="36" height="52" rx="14" fill="#fff"/>
    <rect x="186" y="418" width="140" height="30" rx="15" fill="#fff"/>
    <circle cx="231" cy="165" r="14" fill="#7C3AED"/>
    <circle cx="281" cy="165" r="14" fill="#7C3AED"/>
    <path d="M231 205 q25 22 50 0" fill="none" stroke="#7C3AED" stroke-width="10" stroke-linecap="round"/>
  </g>
</svg>`

mkdirSync('public/icons', { recursive: true })
const jobs = [
  ['public/icons/icon-192.png', 192, svg(0)],
  ['public/icons/icon-512.png', 512, svg(0)],
  ['public/icons/icon-180.png', 180, svg(0)],
  ['public/icons/icon-512-maskable.png', 512, svg(1)],
]
for (const [out, size, source] of jobs) {
  await sharp(Buffer.from(source)).resize(size, size).png().toFile(out)
  console.log('wrote', out)
}

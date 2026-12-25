/**
 * Generates the brand assets from a single SVG definition.
 *
 * Favicons and PWA icons all derive from the same mark
 * here, so the logo exists in one place rather than as half a dozen bitmaps
 * that drift apart the first time the brand changes.
 *
 * The picture of shared links (public/og-default.png) is not drawn here: standard/share in
 * github.com/dawidolko/dawidolko photographs the site and adds the band.
 *
 *   node .tools/scripts/generate-brand-assets.mjs
 *
 * Requires `sharp`, which is a development-only dependency — the generated
 * files are committed, so a normal build and deploy never runs this.
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const publicDir = join(here, '..', '..', 'public');

/* Brand colours, kept in step with the tokens in globals.css. */
const COPPER = '#e8a46c';
const MASK = '#0f4a39';
const WHITE = '#f3f7ef';

/**
 * The logo mark: a CPU die with contact pins and a build arrow rising through
 * the middle. `scale` lets the same geometry render at any output size.
 */
function markSvg({ size = 512, background = 'transparent', padding = 0.16 } = {}) {
  const inner = size * (1 - padding * 2);
  const offset = size * padding;
  const unit = inner / 32;
  const u = (value) => (offset + value * unit).toFixed(2);
  const s = (value) => (value * unit).toFixed(2);

  const pins = [];
  for (const position of [10, 15, 20]) {
    pins.push(
      `<rect x="${u(position)}" y="${u(1)}" width="${s(2)}" height="${s(4)}" rx="${s(0.5)}"/>`,
    );
    pins.push(
      `<rect x="${u(position)}" y="${u(27)}" width="${s(2)}" height="${s(4)}" rx="${s(0.5)}"/>`,
    );
    pins.push(
      `<rect x="${u(1)}" y="${u(position)}" width="${s(4)}" height="${s(2)}" rx="${s(0.5)}"/>`,
    );
    pins.push(
      `<rect x="${u(27)}" y="${u(position)}" width="${s(4)}" height="${s(2)}" rx="${s(0.5)}"/>`,
    );
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" fill="${background}" rx="${background === 'transparent' ? 0 : size * 0.18}"/>
  <g fill="${WHITE}" opacity="0.5">
    ${pins.join('\n    ')}
  </g>
  <rect x="${u(5)}" y="${u(5)}" width="${s(22)}" height="${s(22)}" rx="${s(3.5)}"
        fill="none" stroke="${WHITE}" stroke-width="${s(2)}"/>
  <path d="M ${u(16)} ${u(21.5)} V ${u(11.5)} M ${u(16)} ${u(11.5)} L ${u(11.5)} ${u(16)} M ${u(16)} ${u(11.5)} L ${u(20.5)} ${u(16)}"
        fill="none" stroke="${COPPER}" stroke-width="${s(2.5)}"
        stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

/** The favicon, which adapts to the browser's own light or dark chrome. */
function faviconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
  <style>
    /* The mark is drawn in the board green by default and switches to the
       light tone when the browser chrome is dark, so it stays visible in both. */
    .ink { fill: ${MASK}; }
    .stroke-ink { stroke: ${MASK}; }
    @media (prefers-color-scheme: dark) {
      .ink { fill: ${WHITE}; }
      .stroke-ink { stroke: ${WHITE}; }
    }
  </style>
  <g class="ink" opacity="0.5">
    <rect x="10" y="1" width="2" height="4" rx="0.5"/>
    <rect x="15" y="1" width="2" height="4" rx="0.5"/>
    <rect x="20" y="1" width="2" height="4" rx="0.5"/>
    <rect x="10" y="27" width="2" height="4" rx="0.5"/>
    <rect x="15" y="27" width="2" height="4" rx="0.5"/>
    <rect x="20" y="27" width="2" height="4" rx="0.5"/>
    <rect x="1" y="10" width="4" height="2" rx="0.5"/>
    <rect x="1" y="15" width="4" height="2" rx="0.5"/>
    <rect x="1" y="20" width="4" height="2" rx="0.5"/>
    <rect x="27" y="10" width="4" height="2" rx="0.5"/>
    <rect x="27" y="15" width="4" height="2" rx="0.5"/>
    <rect x="27" y="20" width="4" height="2" rx="0.5"/>
  </g>
  <rect x="5" y="5" width="22" height="22" rx="3.5" fill="none" class="stroke-ink" stroke-width="2"/>
  <path d="M16 21.5V11.5M16 11.5L11.5 16M16 11.5L20.5 16" fill="none" stroke="${COPPER}"
        stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;
}

async function main() {
  const { default: sharp } = await import('sharp');

  await mkdir(publicDir, { recursive: true });

  /* The SVG favicon is written directly — it is the sharpest option wherever
     it is supported, and the PNGs below only exist as a fallback. */
  await writeFile(join(publicDir, 'favicon.svg'), faviconSvg(), 'utf8');

  const iconSource = Buffer.from(markSvg({ size: 512, background: MASK }));

  const targets = [
    { file: 'favicon-96.png', size: 96 },
    { file: 'apple-touch-icon.png', size: 180 },
    { file: 'icon-192.png', size: 192 },
    { file: 'icon-512.png', size: 512 },
  ];

  for (const target of targets) {
    await sharp(iconSource, { density: 400 })
      .resize(target.size, target.size)
      .png({ compressionLevel: 9 })
      .toFile(join(publicDir, target.file));
    console.log(`wrote ${target.file} (${target.size}x${target.size})`);
  }

  /* favicon.ico carries the two sizes that legacy browsers actually request. */
  await sharp(iconSource, { density: 400 })
    .resize(32, 32)
    .toFormat('png')
    .toFile(join(publicDir, 'favicon.ico'));
  console.log('wrote favicon.ico (32x32)');

  console.log('\nBrand assets regenerated.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

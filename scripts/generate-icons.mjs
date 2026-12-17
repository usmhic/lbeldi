// Regenerates the app icons from assets/brand/*.svg.
// Run with `pnpm icons` after changing the brand mark.
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
// sharp is a dependency of the API, so resolve it from there.
const sharp = createRequire(`${root}apps/api/package.json`)('sharp');
const clay = '#b4532a';

const icon = await readFile(`${root}assets/brand/icon.svg`);
const mark = await readFile(`${root}assets/brand/mark.svg`);

const png = (svg, size) => sharp(svg, { density: 1200 }).resize(size, size).png();

// iOS adds its own rounded corners, so the store icon is a full square.
const square = Buffer.from(icon.toString().replace('rx="22" fill', 'fill'));
await png(square, 1024).toFile(`${root}apps/mobile/assets/icon.png`);

// Android adaptive icons crop to a circle: keep the mark inside the 66% safe zone.
const foreground = await png(mark, 780).toBuffer();
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: '#0000' } })
  .composite([{ input: foreground, gravity: 'center' }])
  .png()
  .toFile(`${root}apps/mobile/assets/adaptive-icon.png`);

await png(icon, 48).toFile(`${root}apps/mobile/assets/favicon.png`);

// Web: Next.js picks these up by file name.
await writeFile(`${root}apps/web/src/app/icon.svg`, icon);
await png(square, 180).toFile(`${root}apps/web/src/app/apple-icon.png`);

console.log(`Icons written (background ${clay}).`);

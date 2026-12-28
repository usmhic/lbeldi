// Regenerates the app icons, the sharing picture and the mobile app's rug tiles from
// assets/brand/*.svg and packages/shared/src/rug.ts.
// Run with `pnpm icons` after changing them (build @lbeldi/shared first).
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
// sharp is a dependency of the API, so resolve it from there.
const sharp = createRequire(`${root}apps/api/package.json`)('sharp');
const { RUG_TILE, rugVariants } = await import(`${root}packages/shared/dist/index.js`);

const icon = await readFile(`${root}assets/brand/icon.svg`);
const mark = await readFile(`${root}assets/brand/mark.svg`);

const png = (svg, size) => sharp(svg, { density: 1200 }).resize(size, size).png();

// iOS adds its own rounded corners, so the store icon is a full square.
const square = Buffer.from(icon.toString().replace(/ rx="\d+"/, ''));
if (square.equals(icon)) throw new Error('No rounded corner found in assets/brand/icon.svg');
await png(square, 1024).toFile(`${root}apps/mobile/assets/icon.png`);

// Android adaptive icons crop to a circle: keep the mark inside the 66% safe zone.
const oneColour = Buffer.from(mark.toString().replaceAll('#f6b73c', '#fff'));
const centred = async (svg, size, background, name) =>
  sharp({ create: { width: 1024, height: 1024, channels: 4, background } })
    .composite([{ input: await png(svg, size).toBuffer(), gravity: 'center' }])
    .png()
    .toFile(`${root}apps/mobile/assets/${name}.png`);
await centred(mark, 780, '#0000', 'adaptive-icon');
// For home screens that draw every icon in the colours of the wallpaper.
await centred(oneColour, 780, '#0000', 'monochrome-icon');
// iPhones with dark or tinted icons put their own dark ground behind these.
await centred(mark, 1024, '#0000', 'icon-dark');
await centred(oneColour, 1024, '#000', 'icon-tinted');

// The opening screen, and the logo inside the app, sharp up to 64 points high on every screen.
await png(mark, 512).toFile(`${root}apps/mobile/assets/mark.png`);
for (const name of ['logo', 'logo-dark', 'logo-ar', 'logo-ar-dark']) {
  await sharp(await readFile(`${root}assets/brand/${name}.svg`), { density: 600 })
    .resize({ height: 192 })
    .png()
    .toFile(`${root}apps/mobile/assets/${name}.png`);
}

await png(icon, 48).toFile(`${root}apps/mobile/assets/favicon.png`);

// Web: Next.js picks these up by file name.
await writeFile(`${root}apps/web/src/app/icon.svg`, icon);
await png(square, 180).toFile(`${root}apps/web/src/app/apple-icon.png`);

// The picture shown when a page is shared. Next.js picks it up by file name too.
await sharp(await readFile(`${root}assets/brand/social.svg`))
  .resize(1200, 630)
  .png({ palette: true })
  .toFile(`${root}apps/web/src/app/[locale]/opengraph-image.png`);

// The woven placeholders of the mobile app, with larger copies for sharp screens.
const knot = 6;
await mkdir(`${root}apps/mobile/assets/rugs`, { recursive: true });
for (const rug of rugVariants()) {
  for (const scale of [1, 2, 3]) {
    const size = RUG_TILE * knot * scale;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${RUG_TILE} ${RUG_TILE}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="${rug.background}"/><path fill="${rug.main}" d="${rug.mainPath}"/><path fill="${rug.accent}" d="${rug.accentPath}"/></svg>`;
    const suffix = scale === 1 ? '' : `@${scale}x`;
    await sharp(Buffer.from(svg))
      .png({ palette: true })
      .toFile(`${root}apps/mobile/assets/rugs/${rug.variant}${suffix}.png`);
  }
}

console.log('Icons, sharing picture and rug tiles written.');

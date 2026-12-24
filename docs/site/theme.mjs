// Lbeldi's own pictures: the rug that weaves itself, and the one woven from a visitor's name.
// The patterns are the app's own (packages/shared), so the site never shows a rug the app cannot make.
import { RUG_TILE, rugVariants } from '../../packages/shared/src/rug.ts';

const size = 31;
const middle = (size - 1) / 2;
// Colours by distance from the centre: the logo first, then the borders of a real rug.
const rings = ['s', 0, 'w', 'w', 0, 's', 0, 'w', 0, 0, 'w', 'w', 0, 's', 0];
const colour = (x, y) => {
  const edge = Math.min(x, y, size - 1 - x, size - 1 - y);
  if (edge === 0) return 'w';
  if (edge === 1) return 0;
  const d = Math.abs(x - middle) + Math.abs(y - middle);
  if (d < rings.length) return rings[d];
  const corner = (Math.abs(x - middle) % 6) + (Math.abs(y - middle) % 6);
  return corner === 6 ? 'w' : corner === 0 ? 's' : 0;
};
const row = (y, c) =>
  Array.from({ length: size }, (_, x) => (colour(x, y) === c ? `M${x} ${y}h1v1h-1z` : '')).join('');

export const hero =
  () => `<div class="loom" aria-hidden="true"><svg viewBox="0 -3 ${size} ${size + 6}" preserveAspectRatio="xMidYMid slice">
<path class="warp" d="${Array.from({ length: size }, (_, x) => `M${x + 0.5} -2.6V${size + 2.6}`).join('')}"/>
${Array.from({ length: size }, (_, i) => {
  const y = size - 1 - i;
  return `<g class="weft" style="--i:${i}"><path class="ground" d="M0 ${y}h${size}v1.02h-${size}z"/><path class="wool" d="${row(y, 'w')}"/><path class="saffron" d="${row(y, 's')}"/></g>`;
}).join('')}</svg></div>`;

export const play = ({ c, escape }) => {
  const x = c.play;
  const rugs = rugVariants().map((r) => [r.background, r.main, r.accent, r.mainPath, r.accentPath]);
  return `<div class="weave" data-rugs="${escape(JSON.stringify(rugs))}" data-tile="${RUG_TILE}" data-dyes="${escape(JSON.stringify(x.dyes))}" data-caption="${escape(x.caption)}">
<label><span>${x.label}</span><input type="text" value="${escape(x.name)}" maxlength="40" autocomplete="off" spellcheck="false" dir="auto"></label>
<div class="rug" aria-hidden="true"></div>
<div class="weave-end"><output aria-live="polite"></output><a class="button accent" download="lbeldi-rug.svg" href="#demo">${x.save}</a></div></div>`;
};

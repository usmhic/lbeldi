// Lbeldi's pitch, laid out like cloth: a rug on the wall, bands of dyed wool, and a checkerboard
// where a picture and a chapter take turns.
import * as theme from './theme.mjs';
import { actions, figures, list, screens, sides, step } from './parts.mjs';

export const pitch = (ctx) => {
  const { site, c, t } = ctx;
  return `
<section class="wall"><div class="wall-text"><h1>${c.hero.title}</h1><p class="lead">${c.hero.lead}</p>${actions(ctx)}</div>${theme.hero()}</section>

<section class="problem wrap"><h2>${c.problem.title}</h2><p>${c.problem.text}</p></section>

<section class="who" id="who"><h2 class="sr">${c.cases.title}</h2>
${c.cases.items.map(({ who, title, points }) => `<article><div class="wrap"><div><h3>${who}</h3><p>${title}</p></div>${list(points)}</div></article>`).join('')}</section>

<section class="chapters" id="how"><header class="head wrap"><h2>${c.steps.title}</h2><p>${c.steps.lead}</p></header>
<ol tabindex="0">${c.steps.items.map(([title, text], i) => `<li><div class="chapter"><h3>${title}</h3><p>${text}</p></div><div class="picture">${step(ctx, i)}</div></li>`).join('')}</ol></section>

${sides(ctx)}

${screens(ctx)}

<section class="play" id="demo"><div class="wrap"><div class="play-text"><h2>${c.play.title}</h2><p>${c.play.text}</p></div>${theme.play(ctx)}</div></section>

<section class="wrap market"><h2>${c.market.title}</h2><dl>${figures(ctx)}</dl></section>

<section class="model" id="model"><div class="wrap"><header><h2>${c.model.title}</h2><p>${c.model.text}</p></header>
<ol>${c.model.items.map(([title, text]) => `<li><h3>${title}</h3><p>${text}</p></li>`).join('')}</ol></div></section>

<section class="wrap today"><h2>${c.today.title}</h2>
${[c.today.done, c.today.next].map(([title, items]) => `<div><h3>${title}</h3>${list(items)}</div>`).join('')}</section>

<section class="ask"><div class="wrap"><h2>${c.ask.title}</h2><p>${c.ask.text}</p><a class="button accent" href="${site.contact}">${t.contact}</a></div></section>`;
};

# Brand

<img src="../assets/brand/logo.svg" alt="Lbeldi" height="56"> &nbsp;&nbsp; <img src="../assets/brand/logo-ar.svg" alt="لبلدي" height="56">

_Beldi_ (بلدي) is what Moroccans call the real thing: from here, made by hand, the way it has always
been made. The identity is woven rather than drawn, from the lozenges of Amazigh rugs and the colours
of natural dyes.

## Logo

The mark is the stepped lozenge of a rug, tied knot by knot, with a saffron knot at its heart: the
person behind the product.

| File in [`assets/brand/`](../assets/brand) | Use it for                                              |
| ------------------------------------------ | ------------------------------------------------------- |
| `logo.svg`, `logo-dark.svg`                | The name beside the mark, on light and dark backgrounds |
| `logo-ar.svg`, `logo-ar-dark.svg`          | The same in Arabic, with the mark on the right          |
| `icon.svg`                                 | The mark on its tile: app icon, favicon, avatar         |
| `mark.svg`                                 | The mark alone, on madder only                          |
| `social.svg`                               | The picture shown when a page is shared                 |

- The name is _Lbeldi_ in English, French and Spanish, and _لبلدي_ in Arabic.
- Leave a quarter of the mark's height clear around the logo, and do not show it under 16 px high.
- Do not change its colours, round its knots or turn it.
- The letters in the files are outlines, so they need no font installed.

The app's icons follow the phone: light, dark and tinted on the iPhone; one that fits any shape, and a
single-colour one for themed home screens, on Android. The opening screen is madder, darker when the
phone is dark. Inside the app, the full logo is on the first page and the sign-in page.
The phone's own alerts and text cursors get the madder from `apps/mobile/plugins/brand-tint.js`.

After changing a file, build `@lbeldi/shared` and run `pnpm icons`.

## Colour

The values live in [`globals.css`](../apps/web/src/app/globals.css) for the website and
[`theme.ts`](../apps/mobile/src/ui/theme.ts) for the mobile app. Keep the two the same.
The mobile app also has a dark palette, with the same names, for phones in dark mode.

| Token       | Hex       | Used for                                              |
| ----------- | --------- | ----------------------------------------------------- |
| `madder`    | `#9c1f45` | The brand colour: main buttons, links, the logo tile  |
| `saffron`   | `#f6b73c` | The knot in the logo and in the rugs. Never text      |
| `majorelle` | `#2346a0` | Trust: the verified badge, focus rings                |
| `olive`     | `#4f6128` | Success: paid, shipped, delivered                     |
| `wool`      | `#faf8f7` | Page background, with `wool-dark` for hover and fills |
| `ink`       | `#231619` | Text, with `muted` (`#6b5f62`) for what matters less  |

Contrast, for [WCAG 2.2](https://www.w3.org/TR/WCAG22/) AA (4.5:1): white on `madder` is 7.8:1,
`madder` on `wool` 7.4:1, `muted` on `wool` 5.8:1.

## Type

| Role          | Typeface                                                                                |
| ------------- | --------------------------------------------------------------------------------------- |
| Latin         | [Bricolage Grotesque](https://github.com/ateliertriay/bricolage), slightly irregular    |
| Arabic titles | [Reem Kufi](https://github.com/aliftype/reem-kufi), the kufi of carved wood and zellige |
| Arabic text   | [Noto Sans Arabic](https://notofonts.github.io/)                                        |

On the project website, titles are in [Rakkas](https://fontsource.org/fonts/rakkas), whose Latin and Arabic
letters come from the same reed pen. The app keeps the typefaces above, which stay clear at small sizes.

All are under the SIL Open Font License and self-hosted through [Fontsource](https://fontsource.org).
The mobile app uses the phone's own typeface.

## Woven placeholders

A cooperative or product without a photo gets a rug: one of three motifs in one of five dyes, always
the same for the same id. [`rug.ts`](../packages/shared/src/rug.ts) weaves them; the website draws them
as SVG, and the mobile app shows the tiles that `pnpm icons` saves in `apps/mobile/assets/rugs`.

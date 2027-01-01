// What is particular to this project. Texts are in content/, colours in theme.css.
export default {
  repo: 'usmhic/lbeldi',
  license: 'AGPL-3.0-or-later',
  defaultLang: 'en',
  themeColor: '#9c1f45',
  logo: {
    main: 'assets/brand/logo.svg',
    dark: 'assets/brand/logo-dark.svg',
    ar: 'assets/brand/logo-ar.svg',
    arDark: 'assets/brand/logo-ar-dark.svg',
    icon: 'assets/brand/icon.svg',
  },
  fonts: [
    '@fontsource/rakkas/index.css',
    '@fontsource-variable/bricolage-grotesque/opsz.css',
    '@fontsource-variable/noto-sans-arabic/index.css',
  ],
  openapi: 'docs/openapi.json',
  // Guides: [page name, Markdown file]. Titles and summaries are in content/, under docs.
  docs: [
    {
      id: 'learn',
      pages: [
        ['tutorial', 'docs/tutorial/README.md'],
        ['tutorial-1', 'docs/tutorial/01-run-it.md'],
        ['tutorial-2', 'docs/tutorial/02-follow-an-order.md'],
        ['tutorial-3', 'docs/tutorial/03-your-first-feature.md'],
        ['tutorial-4', 'docs/tutorial/04-next-steps.md'],
      ],
    },
    {
      id: 'architecture',
      pages: [
        ['architecture', 'docs/architecture.md'],
        ['design', 'docs/brand.md'],
        ['scaling', 'docs/scaling.md'],
      ],
    },
    {
      id: 'build',
      pages: [
        ['development', 'docs/development.md'],
        ['mobile', 'apps/mobile/README.md'],
        ['configuration', 'docs/configuration.md'],
        ['deployment', 'docs/deployment.md'],
        ['administration', 'docs/administration.md'],
      ],
    },
    { id: 'reference', pages: [['payments', 'docs/payments.md']] },
    {
      id: 'examples',
      pages: [
        ['examples', 'examples/README.md'],
        ['example-api-client', 'examples/api-client/README.md'],
      ],
    },
    {
      id: 'contribute',
      pages: [
        ['contributing', 'CONTRIBUTING.md'],
        ['code-of-conduct', 'CODE_OF_CONDUCT.md'],
        ['security', 'SECURITY.md'],
        ['support', 'SUPPORT.md'],
        ['changelog', 'CHANGELOG.md'],
      ],
    },
  ],
  // Who to write to about the project.
  contact: 'https://oussama.hichou.me/#contact',
  // Where the figures in content/, under market, were published.
  market: [
    [
      'Hespress',
      'https://fr.hespress.com/436818-cooperatives-marocaines-un-reseau-national-de-plus-de-60-000-structures-en-2024.html',
    ],
    [
      'Morocco World News / ODCO',
      'https://www.moroccoworldnews.com/2025/10/265736/over-267000-women-power-moroccos-cooperative-movement-in-2025/',
    ],
    [
      'TelQuel',
      'https://telquel.ma/instant-t/2026/03/13/les-exportations-de-lartisanat-a-plus-de-12-mmdh-en-2025-un-record_1978714/',
    ],
  ],
  // The walkthrough's screenshots, by name in shots/<language>/.
  steps: ['phone-home', 'phone-story', 'phone-product', 'phone-cart', 'phone-orders'],
  // What each side has: a web page and, when they have one, their version of the app.
  sides: [{ page: 'dashboard', app: 'phone-sell' }, { page: 'admin' }],
  // The system, left to right.
  nodes: [
    { id: 'browser', column: 0, name: 'Browser' },
    { id: 'mobile', column: 0, name: 'Expo app' },
    { id: 'web', column: 1, name: 'Next.js' },
    { id: 'api', column: 1, name: 'NestJS API' },
    { id: 'db', column: 2, name: 'PostgreSQL 16' },
    { id: 'cmi', column: 2, name: 'CMI', optional: true },
    { id: 'smtp', column: 2, name: 'SMTP', optional: true },
    { id: 'files', column: 2, name: 'Disk / S3', optional: true },
  ],
  stack: [
    [['NestJS 12', 'Prisma 7', 'PostgreSQL 16', 'sharp'], 'api'],
    [['Next.js 16', 'React 19', 'next-intl', 'Tailwind CSS 4'], 'web'],
    [['Expo 58', 'React Native', 'SwiftUI', 'Jetpack Compose'], 'mobile'],
    [['TypeScript', 'zod'], 'shared'],
    [['Vitest', 'Playwright', 'Maestro', 'Turborepo'], 'tests'],
    [['Docker', 'GitHub Actions', 'GHCR'], 'ops'],
  ],
  sample: {
    request: 'curl "http://localhost:4000/products?category=rugs"',
    response: `{
  "items": [
    {
      "slug": "azilal-rug-150x100",
      "title": {
        "ar": "زربية أزيلال، 150 × 100 سم",
        "en": "Azilal rug, 150 × 100 cm",
        "es": "Alfombra Azilal, 150 × 100 cm",
        "fr": "Tapis Azilal, 150 × 100 cm"
      },
      "category": "rugs",
      "priceMad": 320000,
      "stock": 2,
      "cooperative": {
        "name": "Coopérative Tissage Azilal",
        "region": "beni-mellal-khenifra",
        "status": "VERIFIED"
      }
      // ...
    }
  ]
  // ...
}`,
  },
  contributeCommands: [
    'git clone https://github.com/usmhic/lbeldi.git\ncd lbeldi\npnpm install',
    'pnpm db:up\ncp apps/api/.env.example apps/api/.env\ncp apps/web/.env.example apps/web/.env.local\npnpm --filter @lbeldi/shared build\npnpm db:migrate && pnpm db:seed\npnpm dev    # http://localhost:3000',
    'pnpm check\npnpm build',
    'git switch -c feat/my-idea\ngit commit -m "feat(web): my idea"',
  ],
  wayLinks: [
    '{docs}/tutorial-3/',
    '{github}/tree/main/packages/shared/src/messages',
    '{github}/issues',
    '{docs}/security/',
  ],
};

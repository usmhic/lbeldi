export default {
  name: 'Lbeldi',
  meta: {
    title: 'Buy from Moroccan cooperatives, and know their story',
    description:
      'A marketplace where Moroccan cooperatives tell their story and sell what they make: rugs, argan oil, honey, pottery. Free and open source, in English, French, Arabic and Spanish.',
    tagline: 'Beldi is what Moroccans call the real thing: from here, made by hand.',
  },
  hero: {
    title: 'Every knot has a name.',
    lead: 'Lbeldi is a marketplace where Moroccan cooperatives tell their story and sell what they make, straight to you.',
    cta: 'See it work',
    cta2: 'Run it yourself',
  },
  strip: [
    'Argan oil',
    'Rugs',
    'Honey',
    'Pottery',
    'Olive oil',
    'Spices & herbs',
    'Textiles',
    'Natural cosmetics',
    'Food',
    'Crafts',
  ],
  steps: {
    title: 'From the loom to your door',
    lead: 'These are real screens, taken from the app with its demo data. The cooperatives in it are fictional.',
    items: [
      [
        'Start anywhere',
        'Browse by category, search, or meet a cooperative from one of the twelve regions.',
      ],
      [
        'Read who made it',
        'Each cooperative tells its story in chapters: who they are, where they work, how they do it.',
      ],
      [
        'Pick a piece',
        'How it’s made, what it weighs, how many are left, and the price in your currency.',
      ],
      ['Pay once', 'One cart and one payment, even when you buy from several cooperatives.'],
      [
        'Follow the parcel',
        'Each cooperative ships its own. You get an email and a tracking number.',
      ],
    ],
  },
  play: {
    title: 'Weave your own rug',
    text: 'In the app, a cooperative without a photo gets a rug, always the same one for the same shop. Type a name and see yours.',
    label: 'A name',
    name: 'Tamount',
    caption: 'Dyed with {dye}, motif {motif} of 3.',
    dyes: ['madder', 'indigo', 'saffron', 'olive', 'nothing: undyed wool'],
    save: 'Save this rug',
  },
  features: {
    title: 'The person comes with the product',
    items: [
      ['A shop with faces', 'Ten categories, search, and the cooperative’s name on every piece.'],
      [
        'Stories in chapters',
        'Texts and photos in up to four languages, with a fallback when one is missing.',
      ],
      ['One cart, many makers', 'A single payment becomes one order for each cooperative.'],
      [
        'A dashboard for cooperatives',
        'Story, photos, products, stock, and orders from paid to delivered.',
      ],
      [
        'Checked by a person',
        'A cooperative stays hidden until an admin has verified its registration.',
      ],
      ['Four currencies', 'Shown in dirhams, euros, dollars or pounds. Always charged in dirhams.'],
      ['Photos made safe', 'Every upload is resized, and its location and camera data removed.'],
    ],
  },
  langs: {
    title: 'Four languages, both directions',
    text: 'English, French, Arabic and Spanish. Arabic titles are set in a kufi like carved wood, and the whole layout turns around.',
  },
  cases: {
    title: 'Who it’s for',
    items: [
      {
        who: 'Buyers',
        title: 'A real rug, not a souvenir',
        points: ['Know who made it, and how', 'Pay in one go', 'Track every parcel'],
      },
      {
        who: 'Cooperatives',
        title: 'Known in the valley, unknown online',
        points: [
          'Tell the story once, in your words',
          'Sell without a middleman',
          'Handle orders from one page',
        ],
      },
      {
        who: 'Networks and associations',
        title: 'Fifty cooperatives, one market',
        points: [
          'Host a marketplace under your name',
          'Verify who can sell',
          'Add categories and languages',
        ],
      },
    ],
  },
  tryit: {
    title: 'Set up the loom at home',
    text: 'One command starts the database, the API, the website and a mailbox, with demo cooperatives and products. You only need Docker.',
    cta: 'Follow the tutorial',
    after:
      'Sign in as buyer@lbeldi.test, azilal@lbeldi.test (a cooperative) or admin@lbeldi.test, with the password you chose.',
  },
  next: { tech: 'How it’s built', contribute: 'Take part', docs: 'Read the guides' },
  tech: {
    title: 'One thread from end to end',
    lead: 'An API, a website and a mobile app in one TypeScript repository, tied together by a shared package of rules, types and translations.',
    facts: [
      ['{endpoints}', 'API endpoints, documented from the code'],
      ['1', 'programming language, from database to phone'],
      ['12', 'regions of Morocco covered'],
      ['4', 'languages, checked by the compiler'],
    ],
    flow: {
      title: 'Follow a request',
      text: 'Pick a scenario and watch which part of the system does the work.',
      nodes: {
        browser: 'Pages, cart and account',
        mobile: 'Android and iOS',
        web: 'Renders stories and products',
        api: 'Owns data and rules',
        db: 'Users, products, orders',
        cmi: 'Card payments',
        smtp: 'Emails',
        files: 'Photos',
      },
      flows: [
        {
          name: 'Read a story',
          steps: [
            ['browser', 'A visitor opens a cooperative’s page, in their language.'],
            [
              'web',
              'Next.js renders it on the server, so it’s fast and search engines can read it.',
            ],
            ['api', 'The API answers only if the cooperative is verified.'],
            ['db', 'Texts are stored per language. If one is missing, another takes its place.'],
          ],
        },
        {
          name: 'Buy from two cooperatives',
          steps: [
            ['browser', 'The cart is sent once, and checked with the rules shared by every app.'],
            ['db', 'Stock is reserved, and one order per cooperative is created.'],
            ['cmi', 'The buyer pays on CMI’s own page. No card number reaches Lbeldi.'],
            ['api', 'CMI calls back with a signed result, applied only once.'],
            ['smtp', 'The buyer and each cooperative get an email in their language.'],
          ],
        },
        {
          name: 'Upload a photo',
          steps: [
            ['browser', 'A cooperative picks a photo from the phone.'],
            [
              'api',
              'It’s turned the right way up, limited to 2000 pixels, and stripped of its location.',
            ],
            ['files', 'It’s saved as WebP under a random name, on disk or in S3.'],
            ['web', 'The page shows it in place of the woven rug.'],
          ],
        },
      ],
    },
    decisions: {
      title: 'Decisions, with their price',
      items: [
        [
          'TypeScript everywhere',
          'Types, validation and translations are written once and used by the API, the website and the app.',
          'The shared package has to be built before the rest.',
        ],
        [
          'One checkout, several orders',
          'Each cooperative ships its own parcel, so each gets its own order, while the buyer pays once.',
          'Refunds and statuses are handled per order.',
        ],
        [
          'Stories are server-rendered',
          'They must load fast on a weak connection and be found by search engines.',
          'The website needs a running Node server.',
        ],
        [
          'Text is data, per language',
          'A cooperative writes in the language it knows. Readers get the closest version available.',
          'Searching in four languages takes more care.',
        ],
        [
          'Charge in dirhams only',
          'Other currencies are a guide for the buyer. There is one real price.',
          'The buyer’s bank sets the final rate.',
        ],
        [
          'Payments behind one interface',
          'A mock for development, CMI for Morocco, and room for others without touching the orders.',
          'Each new gateway needs its own adapter and tests.',
        ],
      ],
    },
    stack: {
      title: 'The stack',
      parts: {
        api: [
          'API',
          'One module per feature, versioned migrations, and photos re-encoded on arrival.',
        ],
        web: [
          'Website',
          'Server components for public pages, client components for the cart and accounts.',
        ],
        mobile: [
          'Mobile app',
          'Native Android and iOS from one codebase, for buying and following orders.',
        ],
        shared: ['Shared package', 'Schemas, prices, regions, statuses, messages, and the rugs.'],
        tests: [
          'Tests',
          'API tests on a real database, and browser tests that buy, ship and verify.',
        ],
        ops: [
          'Delivery',
          'Images for the API and the website, a Compose stack and a dev container.',
        ],
      },
    },
    integrations: {
      title: 'What it connects to',
      items: [
        ['CMI', 'Card payments through Moroccan banks, on their hosted page with 3D Secure.'],
        ['Other gateways', 'Stripe, PayPal or Payzone can be added behind the same interface.'],
        [
          'S3-compatible storage',
          'AWS S3, Cloudflare R2 or SeaweedFS for photos. A local folder by default.',
        ],
        ['SMTP', 'Order emails through any provider. In development they stay in a local mailbox.'],
        ['Exchange rates', 'Built in, and replaced with one setting.'],
        ['Your app', 'The API is public and documented. A typed client is in the examples.'],
      ],
    },
    api: {
      title: 'An API you can read',
      text: 'JSON over HTTP, text in every language and prices in centimes. Reading cooperatives and products needs no account.',
    },
    quality: {
      title: 'What keeps it honest',
      items: [
        [
          'Sign-in under guard',
          'Passwords are hashed with bcrypt, and sign-in is limited to ten tries a minute.',
        ],
        ['No price from the browser', 'The API works out every total itself, in whole centimes.'],
        ['Tests on the real thing', 'API tests use PostgreSQL, not a mock.'],
        [
          'A full purchase, every time',
          'Playwright buys, pays, ships and verifies against the running apps.',
        ],
        [
          'Readable by everyone',
          'Text contrast meets WCAG AA, pages work with a keyboard, and layouts flip for Arabic.',
        ],
        ['No missing words', 'The compiler refuses a translation that lacks a message.'],
      ],
    },
    scale: {
      title: 'Grows when you need it',
      text: 'The same images go from one small server to a cluster. The guide says when each step is worth it.',
      items: [
        ['One server', 'Docker Compose behind a CDN, with a backup each night.'],
        ['Managed services', 'A managed database, S3 for photos, and two copies of each app.'],
        [
          'Heavy traffic',
          'A cache, a queue and read replicas, only when measurements ask for them.',
        ],
      ],
    },
  },
  contribute: {
    title: 'Add your thread',
    lead: 'Fix a sentence, add a category, build a feature. The tutorial takes you through the whole project in about an hour.',
    stepsTitle: 'Your first change',
    steps: [
      [
        'Get the code',
        'You need Node.js 22, pnpm 10 and Docker. Or open the dev container, which has them all.',
      ],
      [
        'Start the apps',
        'The seed prints the password of the demo accounts. The website reloads as you type.',
      ],
      ['Run the checks', 'The same ones as CI: linter, formatting, types and tests.'],
      [
        'Open a pull request',
        'Work on a branch and use Conventional Commits. CI also builds the images and the mobile bundle.',
      ],
    ],
    waysTitle: 'Ways to help',
    ways: [
      ['Write a feature', 'Chapter 3 of the tutorial adds a category, everywhere it’s needed.'],
      [
        'Improve a translation',
        'Each language is one file, and the compiler tells you if something is missing.',
      ],
      ['Report a problem', 'Say what you did, what you expected and what happened.'],
      ['Report a vulnerability', 'Privately, please. The security policy says how.'],
    ],
  },
  docs: {
    tutorial: ['Tutorial', 'Four chapters, from the first run to the first pull request'],
    'tutorial-1': ['1. Run it and look around', 'Play buyer, cooperative and admin'],
    'tutorial-2': ['2. Follow an order', 'From the cart button to the email in the inbox'],
    'tutorial-3': ['3. Your first feature', 'Add a product category across every app'],
    'tutorial-4': ['4. Where to go next', 'Pick something real to work on'],
    architecture: ['Architecture', 'Apps, data model, order lifecycle and choices'],
    design: ['Brand guide', 'Logo, colours, type and woven placeholders'],
    scaling: ['Scaling and hosting', 'Three stages, where to host, and rough costs'],
    development: ['Development', 'Set up, run and test each app'],
    configuration: ['Configuration', 'Every setting, its default and when you need it'],
    deployment: ['Deployment', 'Go live with HTTPS, backups and updates'],
    payments: ['Payments', 'The mock provider, CMI, and adding a gateway'],
    examples: ['Examples', 'What’s in the folder and how to run it'],
    'example-api-client': ['API client', 'A typed script that browses and orders'],
    contributing: ['Contribution guide', 'Branches, commits, reviews and tests'],
    'code-of-conduct': ['Code of conduct', 'How we treat each other'],
    security: ['Security policy', 'Report a vulnerability in private'],
    support: ['Support', 'Where to ask, and what to include'],
    changelog: ['Changelog', 'What changed, version by version'],
  },
};

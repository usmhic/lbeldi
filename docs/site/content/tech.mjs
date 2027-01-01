// The technical pages, in English only.
export default {
  next: {
    tech: 'How it’s built',
    contribute: 'Take part',
    docs: 'Read the guides',
    ai: 'Start with an AI assistant',
    tutorial: 'Follow the tutorial',
  },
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
        [
          'One app, two versions',
          'The phone app asks what brings you, then opens as a shop or as a cooperative’s workplace. One download, one account, one tap between the two.',
          'Every change has to be tried from both sides.',
        ],
        [
          'The admin panel is on the web only',
          'Work that touches everyone deserves a wide screen, and the phone app stays small. The API checks every change and writes down who made it.',
          'Admins away from a desk use the browser of their phone.',
        ],
        [
          'A suspension counts at once',
          'The API looks the account up on each request, so a token that is still valid opens nothing once its owner is suspended.',
          'One more short query per request.',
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
          'The phone’s own controls on iPhone, iPad and Android, for buyers and for cooperatives.',
        ],
        shared: ['Shared package', 'Schemas, prices, regions, statuses, messages, and the rugs.'],
        tests: [
          'Tests',
          'API tests on a real database, browser tests that buy, ship, verify and suspend, and simulators that walk through the app.',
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
    app: {
      title: 'Inside the mobile app',
      text: 'Screens at the top, plain rules at the bottom. A folder may only use the ones below it, and the linter refuses anything else.',
      layers: [
        ['Screens', 'One file per page'],
        ['parts', 'The shop and the cooperative’s side: photos and rugs, orders, the address'],
        ['ui', 'Building blocks, and the brand'],
        ['state', 'Session, cart, language and currency'],
        ['api', 'Requests, and their address'],
        ['device', 'Haptics'],
        ['domain', 'How pages fit each screen, without React'],
      ],
      items: [
        [
          'HTTPS, or nothing',
          'An app built for buyers refuses any other address. Only a developer’s own computer may do without.',
        ],
        [
          'The sign-in stays put',
          'The Keychain or the Android Keystore encrypts it, for this phone only. It is in no backup.',
        ],
        ['No endless wait', 'A request gives up after 20 seconds and says so.'],
        [
          'One function for every screen',
          'The window’s width alone decides: two products per row on a phone, up to five on a tablet, and the photo beside its text when both fit.',
        ],
        [
          'The brand, down to the alerts',
          'Icons for light, dark and tinted home screens, and system alerts and text cursors in Lbeldi’s colours.',
        ],
        [
          'Walked through, not only compiled',
          'Maestro buys a jar of amlou, then ships it as the cooperative, on an Android emulator and an iPhone simulator, then opens a small phone and an iPad, both ways up.',
        ],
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
  ai: {
    title: 'Start with an AI assistant',
    lead: 'The repository tells your assistant how it works. Open it in Claude Code, Copilot, Cursor or any tool that reads AGENTS.md, and ask.',
    stepsTitle: 'From clone to pull request',
    steps: [
      [
        'Open the project',
        'Your assistant reads AGENTS.md first: the commands, what each package does, the conventions and what it must never do. Claude Code is shown here; any other tool opens the same folder.',
        'git clone https://github.com/usmhic/lbeldi.git\ncd lbeldi\nclaude',
        'sh',
      ],
      [
        'Ask for a tour',
        'Read the files it names. You’ll need to judge its work later.',
        'Read AGENTS.md and docs/architecture.md. Then explain, with file names, how one cart becomes one order for each cooperative.',
        'text',
      ],
      [
        'Run it together',
        'You only need Docker to see the whole market.',
        'Start the whole stack with Docker Compose and a demo password I choose, then tell me which demo accounts I can sign in with.',
        'text',
      ],
      [
        'Make one small change',
        'Say what a user should see, and ask for a plan before the code.',
        'On a product page, show other products from the same cooperative. Add the title in English, French, Arabic and Spanish, with a test. Show me your plan first.',
        'text',
      ],
      [
        'Check, then propose',
        'The same checks run in CI. Read the whole diff yourself before you open the pull request.',
        'pnpm check && pnpm build',
        'sh',
      ],
    ],
    rulesTitle: 'Rules for the assistant, and for you',
    rulesText: 'AI-assisted changes are welcome. They’re reviewed like any other change.',
    rules: [
      ['You answer for the code', 'Don’t send a change you can’t explain.'],
      [
        'Shared rules stay shared',
        'Validation, types and translations live in packages/shared, once for every app.',
      ],
      [
        'Money is counted in whole centimes',
        'Always in dirhams. Other currencies are for display.',
      ],
      ['Four languages, every time', 'The compiler tells you when a text is missing.'],
      ['Tests stay', 'Never skip or weaken one to get a green check.'],
      ['No secrets in a prompt or a commit', 'Demo accounts and fake values are enough.'],
    ],
    agents: 'Read AGENTS.md',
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
    mobile: ['Mobile app', 'The iPhone and Android app: how to run it and how it is built'],
    configuration: ['Configuration', 'Every setting, its default and when you need it'],
    deployment: ['Deployment', 'Go live with HTTPS, backups and updates'],
    administration: [
      'Running the marketplace',
      'The admin panel, page by page, and what each decision does',
    ],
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

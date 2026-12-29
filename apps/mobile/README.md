# @lbeldi/mobile

The Lbeldi app for Android and iOS: Expo with expo-router. It is one app for two kinds of people.
Buyers browse cooperatives, keep a cart, check out and follow their orders. Cooperatives see what
waits, move their orders, and manage their products, profile and story.

The first screen asks which of the two someone is. An account that sells can also shop: the account
tab changes from one to the other. The admin panel is on the website only.

## Run it

Start the API first (see [apps/api](../api)), then from the repository root:

```bash
cp apps/mobile/.env.example apps/mobile/.env     # on a phone, use your computer's LAN address
pnpm dev:mobile                                  # then open it in Expo Go or a simulator
```

| Script           | What it does                                               |
| ---------------- | ---------------------------------------------------------- |
| `start`          | Expo development server                                    |
| `android`, `ios` | Expo development server opened on a device or simulator    |
| `typecheck`      | Type check                                                 |
| `test`           | Unit tests (Vitest)                                        |
| `bundle:check`   | Exports the Android and iOS JavaScript bundles (run in CI) |

Store builds use EAS; see [docs/deployment.md](../../docs/deployment.md#mobile-app).

## Layout

```
app/                  screens, one file per route (expo-router)
  welcome.tsx         the first screen: a language, and what brings someone here
  (tabs)/             for buyers: home, shop, cart and account tabs, each with its own native header
  sell/               for cooperatives: overview, orders, products and account tabs
  edit/               a cooperative's forms: a product, the profile, the story
  cooperative/, product/   detail screens
  checkout.tsx, orders.tsx, login.tsx, open-cooperative.tsx
src/                  each folder only uses the ones below it, which ESLint checks
  parts/              the shop: photos and rugs, order cards, forms, the account page
  ui/                 building blocks and the brand: `Page`, `CardList`, `Button`, `useUi()`, `theme.ts`
  state/              session, cart, language, currency and mode (`useStore()`), `useLoad()`, `useAction()`
  api/                API client (`api`, and `coopApi` for cooperatives) and its address (EXPO_PUBLIC_API_URL)
  device/             haptics and the photo picker
  domain/             plain rules without React: where the app opens, how pages fit each screen
assets/               icons, logos and rugs, drawn by `pnpm icons`
plugins/              the brand's colour for alerts and text cursors, set when the apps are built
walkthrough/          what the robot does on a simulator, for GitHub Actions
```

## On real phones' software

`.github/workflows/mobile-native.yml` builds the app and uses it on an iPhone simulator and an Android
emulator, as a buyer and as a cooperative, following the steps in `walkthrough/`, then looks around on a small phone and on a tablet, upright and
on its side, in the dark. When a screen or a text in them changes, change them
too. The pictures are in the run's artifacts, and in small at the end of each job's log.

## Native first

Use what the phone already has before drawing something new:

| For                         | Use                                                                  |
| --------------------------- | -------------------------------------------------------------------- |
| Tabs                        | `NativeTabs` from `expo-router/native-tabs`                          |
| Titles, back, search        | the native stack header, `Stack.SearchBar`                           |
| Settings, pickers, segments | `@expo/ui`: SwiftUI on iOS, Jetpack Compose on Android               |
| Icons                       | `Icon`, which draws SF Symbols or Material Symbols                   |
| Confirmations               | `Alert.alert`, with a `cancel` and a `destructive` button            |
| Feedback                    | `haptics`: `select` for choices, `success` and `error` for results   |
| A page that scrolls         | `Page`, and `CardList` for cards                                     |
| Two to four choices         | `Segments`                                                           |
| Photos                      | `choosePhotos()`: the phone's picker, so the app needs no permission |
| Pages with a form           | `FormPage` keeps the field and the button above the keyboard         |
| Cards that open a page      | `CardLink`, with the iOS preview and zoom                            |

Take colours and text styles from `useUi()`, so every screen follows dark mode.

## Every screen, and a safe connection

- `Page` keeps text narrow enough to read and centres it on tablets; `CardList` shows more cards side by
  side; both stay clear of the notch when the phone turns. `useLayout()` gives the widths for anything
  else.
- An app built for buyers refuses an API address without HTTPS (`src/api/address.ts`). Only the
  development server and `localhost` may do without.
- The sign-in is encrypted by the phone, stays on it and is in no backup.

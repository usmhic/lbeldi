# @lbeldi/mobile

The Lbeldi app for Android and iOS: Expo with expo-router. Buyers browse cooperatives, keep a
cart, check out and follow their orders; cooperative owners can update their orders.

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
| `bundle:check`   | Exports the Android and iOS JavaScript bundles (run in CI) |

Store builds use EAS; see [docs/deployment.md](../../docs/deployment.md#mobile-app).

## Layout

```
app/                  screens, one file per route (expo-router)
  (tabs)/             home, shop, cart and account tabs, each with its own native header
  cooperative/, product/   detail screens
  checkout.tsx, orders.tsx, login.tsx
  shop-orders.tsx     incoming orders, for cooperative owners
src/
  api.ts              API client (EXPO_PUBLIC_API_URL)
  store.tsx           session, cart, language and currency, kept on the device
  theme.ts            design tokens, light and dark
  ui-theme.ts, ui.tsx shared styles (`useUi()`) and components
  icon.tsx            one name for each SF Symbol and its Material Symbol
  use-load.ts         loading, pull to refresh and errors for a screen
assets/               app icons
walkthrough/          what the robot does on a simulator, for GitHub Actions
```

## On real phones' software

`.github/workflows/mobile-native.yml` builds the app and uses it on an iPhone simulator and an Android
emulator, following the steps in `walkthrough/`. When a screen or a text in them changes, change them
too. The pictures are in the run's artifacts, and in small at the end of each job's log.

## Native first

Use what the phone already has before drawing something new:

| For                         | Use                                                                |
| --------------------------- | ------------------------------------------------------------------ |
| Tabs                        | `NativeTabs` from `expo-router/native-tabs`                        |
| Titles, back, search        | the native stack header, `Stack.SearchBar`                         |
| Settings, pickers, segments | `@expo/ui`: SwiftUI on iOS, Jetpack Compose on Android             |
| Icons                       | `Icon`, which draws SF Symbols or Material Symbols                 |
| Confirmations               | `Alert.alert`, with a `cancel` and a `destructive` button          |
| Feedback                    | `haptics`: `select` for choices, `success` and `error` for results |
| Pages with a form           | `FormPage` keeps the field and the button above the keyboard       |
| Cards that open a page      | `CardLink`, with the iOS preview and zoom                          |

Take colours and text styles from `useUi()`, so every screen follows dark mode.

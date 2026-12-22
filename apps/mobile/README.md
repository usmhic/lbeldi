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
  (tabs)/             home, shop, cart and account tabs
  cooperative/, product/   detail screens
  checkout.tsx, orders.tsx, login.tsx
src/
  api.ts              API client (EXPO_PUBLIC_API_URL)
  store.tsx           session, cart, language and currency, kept on the device
  theme.ts, ui.tsx    design tokens and shared components
assets/               app icons
```

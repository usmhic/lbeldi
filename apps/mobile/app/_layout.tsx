import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CartButton } from '@/parts/cart-button';
import { StoreProvider, useStore } from '@/state/store';
import { Loading, useUi } from '@/ui';
import { useScreenOptions } from '@/ui/screen-options';

const cartButton = () => <CartButton />;

function Navigator() {
  const { ready, t, cart, home } = useStore();
  const { colors, isDark } = useUi();
  const screenOptions = useScreenOptions();
  if (!ready) return <Loading />;
  // The iPhone draws a glass circle for a button that shows nothing, so no button without a cart.
  const headerRight = cart.length > 0 && home !== 'sell' ? cartButton : undefined;
  const base = isDark ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider
      value={{
        ...base,
        colors: {
          ...base.colors,
          primary: colors.madder,
          background: colors.wool,
          card: colors.wool,
          text: colors.ink,
          border: colors.line,
        },
      }}
    >
      <Stack screenOptions={screenOptions}>
        {/* One of these three is where the app opens. Changing `home` puts the next in its place. */}
        <Stack.Protected guard={home === '(tabs)'} redirectTo={home}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false, title: t('nav.home') }} />
        </Stack.Protected>
        <Stack.Protected guard={home === 'welcome'} redirectTo={home}>
          <Stack.Screen name="welcome" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={home === 'sell'} redirectTo={home}>
          <Stack.Screen name="sell" options={{ headerShown: false, title: t('nav.dashboard') }} />
          <Stack.Screen name="edit/product/[id]" />
          <Stack.Screen name="edit/profile" options={{ title: t('dashboard.profile') }} />
          <Stack.Screen name="edit/story" options={{ title: t('dashboard.story') }} />
        </Stack.Protected>
        <Stack.Screen name="cooperative/[slug]" options={{ title: '', headerRight }} />
        <Stack.Screen name="product/[id]" options={{ title: '', headerRight }} />
        <Stack.Screen name="checkout" options={{ title: t('checkout.title') }} />
        <Stack.Screen name="orders" options={{ title: t('nav.orders') }} />
        <Stack.Screen name="login" options={{ title: t('nav.login'), presentation: 'modal' }} />
        <Stack.Screen
          name="open-cooperative"
          options={{ title: t('nav.sell'), presentation: 'modal' }}
        />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <StoreProvider>
      <StatusBar style="auto" />
      <Navigator />
    </StoreProvider>
  );
}

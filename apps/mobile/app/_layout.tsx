import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CartButton } from '@/parts/cart-button';
import { StoreProvider, useStore } from '@/state/store';
import { Loading, useUi } from '@/ui';
import { useScreenOptions } from '@/ui/screen-options';

const cartButton = () => <CartButton />;

function Navigator() {
  const { ready, t, cart } = useStore();
  const { colors, isDark } = useUi();
  const screenOptions = useScreenOptions();
  if (!ready) return <Loading />;
  // The iPhone draws a glass circle for a button that shows nothing, so no button without a cart.
  const headerRight = cart.length > 0 ? cartButton : undefined;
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
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: t('nav.home') }} />
        <Stack.Screen name="cooperative/[slug]" options={{ title: '', headerRight }} />
        <Stack.Screen name="product/[id]" options={{ title: '', headerRight }} />
        <Stack.Screen name="checkout" options={{ title: t('checkout.title') }} />
        <Stack.Screen name="orders" options={{ title: t('nav.orders') }} />
        <Stack.Screen name="shop-orders" options={{ title: t('dashboard.orders') }} />
        <Stack.Screen name="login" options={{ title: t('nav.login'), presentation: 'modal' }} />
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

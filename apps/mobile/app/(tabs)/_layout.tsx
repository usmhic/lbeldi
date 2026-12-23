import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { useStore } from '@/store';
import { colors } from '@/theme';
import { Icon, type IconName } from '@/ui';

const icon =
  (name: IconName) =>
  ({ color, focused }: { color: ColorValue; focused: boolean }) => (
    <Icon name={(focused ? name : `${name}-outline`) as IconName} size={22} color={String(color)} />
  );

export default function TabsLayout() {
  const { t, cart } = useStore();
  const count = cart.reduce((n, l) => n + l.quantity, 0);
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.madder,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.line },
        tabBarBadgeStyle: { backgroundColor: colors.madder },
        headerStyle: { backgroundColor: colors.wool },
        headerShadowVisible: false,
        headerTitleStyle: { color: colors.ink, fontWeight: '600' },
        sceneStyle: { backgroundColor: colors.wool },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: t('nav.cooperatives'), tabBarIcon: icon('people') }}
      />
      <Tabs.Screen name="shop" options={{ title: t('nav.shop'), tabBarIcon: icon('storefront') }} />
      <Tabs.Screen
        name="cart"
        options={{
          title: t('nav.cart'),
          tabBarIcon: icon('bag-handle'),
          tabBarBadge: count || undefined,
          tabBarAccessibilityLabel: `${t('nav.cart')}, ${count}`,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{ title: t('nav.account'), tabBarIcon: icon('person-circle') }}
      />
    </Tabs>
  );
}

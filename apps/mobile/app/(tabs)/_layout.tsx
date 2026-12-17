import { Tabs } from 'expo-router';
import { type ColorValue, Text } from 'react-native';
import { useStore } from '@/store';
import { colors } from '@/theme';

const icon = (glyph: string) => ({ color }: { color: ColorValue }) => <Text style={{ color, fontSize: 18 }}>{glyph}</Text>;

export default function TabsLayout() {
  const { t, cart } = useStore();
  const count = cart.reduce((n, l) => n + l.quantity, 0);
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.clay,
        headerStyle: { backgroundColor: colors.sand },
        sceneStyle: { backgroundColor: colors.sand },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('nav.cooperatives'), tabBarIcon: icon('✦') }} />
      <Tabs.Screen name="shop" options={{ title: t('nav.shop'), tabBarIcon: icon('◈') }} />
      <Tabs.Screen name="cart" options={{ title: t('nav.cart'), tabBarIcon: icon('◍'), tabBarBadge: count || undefined }} />
      <Tabs.Screen name="account" options={{ title: t('nav.account'), tabBarIcon: icon('◉') }} />
    </Tabs>
  );
}

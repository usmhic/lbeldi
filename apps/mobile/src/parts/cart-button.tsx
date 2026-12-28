import { router } from 'expo-router';
import { Text } from 'react-native';
import { useStore } from '@/state/store';
import { Icon, Touch, useUi } from '@/ui';

/** The way to the cart from pages that sit above the tabs. Empty while the cart is. */
export function CartButton() {
  const { t, cart } = useStore();
  const { colors, styles } = useUi();
  const count = cart.reduce((n, l) => n + l.quantity, 0);
  if (count === 0) return null;
  return (
    <Touch
      accessibilityLabel={`${t('nav.cart')}, ${count}`}
      hitSlop={8}
      onPress={() => router.navigate('/cart')}
      style={[styles.row, { gap: 4, paddingHorizontal: 8, minHeight: 36, borderRadius: 18 }]}
    >
      <Icon name="bag" size={22} color={colors.madder} />
      <Text style={{ color: colors.madder, fontSize: 16, fontWeight: '600' }}>{count}</Text>
    </Touch>
  );
}

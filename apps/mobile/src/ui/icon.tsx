import { type SymbolViewProps, SymbolView } from 'expo-symbols';
import type { ColorValue } from 'react-native';
import { useUi } from './use-ui';

/** SF Symbols on iOS, Material Symbols on Android: the icons each phone uses everywhere else. */
export const ICONS = {
  add: { ios: 'plus', android: 'add', web: 'add' },
  alert: { ios: 'exclamationmark.circle', android: 'error', web: 'error' },
  bag: { ios: 'bag', android: 'shopping_bag', web: 'shopping_bag' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  clock: { ios: 'clock', android: 'schedule', web: 'schedule' },
  delete: { ios: 'trash', android: 'delete', web: 'delete' },
  chart: { ios: 'chart.bar', android: 'bar_chart', web: 'bar_chart' },
  done: { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' },
  edit: { ios: 'pencil', android: 'edit', web: 'edit' },
  failed: { ios: 'xmark.circle', android: 'cancel', web: 'cancel' },
  info: { ios: 'info.circle', android: 'info', web: 'info' },
  lock: { ios: 'lock', android: 'lock', web: 'lock' },
  // The mirrored names follow the reading direction of the app.
  next: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  offline: { ios: 'wifi.slash', android: 'wifi_off', web: 'wifi_off' },
  orders: { ios: 'shippingbox', android: 'package_2', web: 'package_2' },
  person: { ios: 'person.crop.circle', android: 'account_circle', web: 'account_circle' },
  photo: { ios: 'photo.badge.plus', android: 'add_photo_alternate', web: 'add_photo_alternate' },
  refresh: { ios: 'arrow.clockwise', android: 'refresh', web: 'refresh' },
  remove: { ios: 'minus', android: 'remove', web: 'remove' },
  shop: { ios: 'storefront', android: 'storefront', web: 'storefront' },
  story: { ios: 'book', android: 'menu_book', web: 'menu_book' },
  swap: { ios: 'arrow.left.arrow.right', android: 'swap_horiz', web: 'swap_horiz' },
  test: { ios: 'testtube.2', android: 'experiment', web: 'experiment' },
  verified: { ios: 'checkmark.seal.fill', android: 'verified', web: 'verified' },
} as const satisfies Record<string, SymbolViewProps['name']>;

export type IconName = keyof typeof ICONS;

export function Icon({
  name,
  size = 20,
  color,
}: {
  name: IconName;
  size?: number;
  color?: ColorValue;
}) {
  const { colors, rtl } = useUi();
  // The phone would follow its own language here, not the one chosen in the app.
  const flip = rtl && name === 'next';
  return (
    <SymbolView
      name={ICONS[name]}
      size={size}
      tintColor={color ?? colors.ink}
      style={flip ? { transform: [{ scaleX: -1 }] } : undefined}
    />
  );
}

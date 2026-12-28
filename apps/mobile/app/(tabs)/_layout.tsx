import { NativeTabs } from 'expo-router/native-tabs';
import { useStore } from '@/state/store';
import { useUi } from '@/ui';

/** The system's own tab bar: Liquid Glass on iOS 26, Material on Android. */
export default function TabsLayout() {
  const { t, cart } = useStore();
  const { colors, white, rtl } = useUi();
  const count = cart.reduce((n, l) => n + l.quantity, 0);
  return (
    <NativeTabs
      tintColor={colors.madder}
      badgeBackgroundColor={colors.madderFill}
      badgeTextColor={white}
      minimizeBehavior="onScrollDown"
      // The iPhone would follow its own language here, not the one chosen in the app.
      unstable_nativeProps={{ direction: rtl ? 'rtl' : 'ltr' }}
      {...(process.env.EXPO_OS === 'android' && {
        labelVisibilityMode: 'labeled' as const,
        backgroundColor: colors.surface,
        indicatorColor: colors.woolDark,
        iconColor: { default: colors.muted, selected: colors.madder },
        labelStyle: { default: { color: colors.muted }, selected: { color: colors.madder } },
      })}
    >
      <NativeTabs.Trigger name="(home)">
        <NativeTabs.Trigger.Label>{t('nav.cooperatives')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person.3', selected: 'person.3.fill' }}
          md="groups"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="shop">
        <NativeTabs.Trigger.Label>{t('nav.shop')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'storefront', selected: 'storefront.fill' }}
          md="storefront"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="cart" accessibilityLabel={`${t('nav.cart')}, ${count}`}>
        <NativeTabs.Trigger.Label>{t('nav.cart')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'bag', selected: 'bag.fill' }} md="shopping_bag" />
        {count > 0 ? <NativeTabs.Trigger.Badge>{String(count)}</NativeTabs.Trigger.Badge> : null}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="account">
        <NativeTabs.Trigger.Label>{t('nav.account')}</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person.crop.circle', selected: 'person.crop.circle.fill' }}
          md="account_circle"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

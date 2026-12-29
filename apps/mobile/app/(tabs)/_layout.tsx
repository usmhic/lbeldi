import { NativeTabs } from 'expo-router/native-tabs';
import { useStore } from '@/state/store';
import { useTabBar } from '@/ui/tab-bar';

/** The app of a buyer. */
export default function TabsLayout() {
  const { t, cart } = useStore();
  const tabBar = useTabBar();
  const count = cart.reduce((n, l) => n + l.quantity, 0);
  return (
    <NativeTabs {...tabBar}>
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

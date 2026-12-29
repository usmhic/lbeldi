import { router } from 'expo-router';
import { AccountPage, type AccountRow } from '@/parts/account-page';
import { useStore } from '@/state/store';

/** Someone who came to buy, with the way to selling. */
export default function Account() {
  const { t, user, setMode } = useStore();

  const selling: Record<'visitor' | NonNullable<typeof user>['role'], AccountRow> = {
    visitor: {
      title: t('nav.sell'),
      icon: 'shop',
      onPress: () => router.push('/login?as=cooperative'),
    },
    BUYER: { title: t('nav.sell'), icon: 'shop', onPress: () => router.push('/open-cooperative') },
    COOP_OWNER: {
      title: t('welcome.switchToSelling'),
      icon: 'swap',
      onPress: () => setMode('sell'),
    },
    ADMIN: { title: t('nav.admin'), icon: 'info', note: t('welcome.adminOnWeb') },
  };

  return (
    <AccountPage
      rows={[
        user
          ? { title: t('nav.orders'), icon: 'orders', onPress: () => router.push('/orders') }
          : { title: t('nav.login'), icon: 'person', onPress: () => router.push('/login') },
        selling[user?.role ?? 'visitor'],
      ]}
    />
  );
}

import { router } from 'expo-router';
import { coopApi } from '@/api';
import { AccountPage, type AccountRow } from '@/parts/account-page';
import { useStore } from '@/state/store';
import { useMine } from '@/state/use-load';

/** The cooperative's own page, and the way back to shopping. */
export default function SellAccount() {
  const { t, setMode } = useStore();
  const { data: coop } = useMine(coopApi.get);

  // The public page exists once the cooperative is verified.
  const publicPage: AccountRow[] =
    coop?.status === 'VERIFIED'
      ? [
          {
            title: t('dashboard.viewPage'),
            icon: 'shop',
            onPress: () =>
              router.push({ pathname: '/cooperative/[slug]', params: { slug: coop.slug } }),
          },
        ]
      : [];

  return (
    <AccountPage
      rows={[
        {
          title: t('dashboard.profile'),
          icon: 'edit',
          onPress: () => router.push('/edit/profile'),
        },
        { title: t('dashboard.story'), icon: 'story', onPress: () => router.push('/edit/story') },
        ...publicPage,
        { title: t('welcome.switchToBuying'), icon: 'swap', onPress: () => setMode('buy') },
      ]}
    />
  );
}

import { router } from 'expo-router';
import { useStore } from '@/state/store';
import { HeaderButton } from '@/ui';
import { TabStack } from '@/ui/tab-stack';

export default function SellProductsLayout() {
  const { t } = useStore();
  return (
    <TabStack
      title={t('dashboard.products')}
      action={() => (
        <HeaderButton
          icon="add"
          label={t('dashboard.newProduct')}
          onPress={() => router.push('/edit/product/new')}
        />
      )}
    />
  );
}

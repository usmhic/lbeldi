import { useStore } from '@/store';
import { TabStack } from '@/tab-stack';

export default function ShopLayout() {
  const { t } = useStore();
  return <TabStack title={t('nav.shop')} />;
}

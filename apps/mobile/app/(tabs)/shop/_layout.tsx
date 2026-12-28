import { useStore } from '@/state/store';
import { TabStack } from '@/ui/tab-stack';

export default function ShopLayout() {
  const { t } = useStore();
  return <TabStack title={t('nav.shop')} />;
}

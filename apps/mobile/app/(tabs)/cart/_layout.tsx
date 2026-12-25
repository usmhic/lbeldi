import { useStore } from '@/store';
import { TabStack } from '@/tab-stack';

export default function CartLayout() {
  const { t } = useStore();
  return <TabStack title={t('cart.title')} />;
}

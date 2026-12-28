import { useStore } from '@/state/store';
import { TabStack } from '@/ui/tab-stack';

export default function CartLayout() {
  const { t } = useStore();
  return <TabStack title={t('cart.title')} />;
}

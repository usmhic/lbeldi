import { useStore } from '@/state/store';
import { TabStack } from '@/ui/tab-stack';

export default function SellOrdersLayout() {
  const { t } = useStore();
  return <TabStack title={t('dashboard.orders')} />;
}

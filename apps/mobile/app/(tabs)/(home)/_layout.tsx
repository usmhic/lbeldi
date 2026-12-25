import { useStore } from '@/store';
import { TabStack } from '@/tab-stack';

export default function HomeLayout() {
  const { t } = useStore();
  return <TabStack title={t('nav.cooperatives')} />;
}

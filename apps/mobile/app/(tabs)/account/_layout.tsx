import { useStore } from '@/state/store';
import { TabStack } from '@/ui/tab-stack';

export default function AccountLayout() {
  const { t } = useStore();
  return <TabStack title={t('nav.account')} />;
}

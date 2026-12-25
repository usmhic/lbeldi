import { useStore } from '@/store';
import { TabStack } from '@/tab-stack';

export default function AccountLayout() {
  const { t } = useStore();
  return <TabStack title={t('nav.account')} large={false} />;
}

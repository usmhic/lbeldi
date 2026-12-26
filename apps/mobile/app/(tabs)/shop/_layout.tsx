import { useStore } from '@/store';
import { TabStack } from '@/tab-stack';

export default function ShopLayout() {
  const { t } = useStore();
  // Not large: with the search field below it, iOS 26 leaves the place of a large title empty.
  return <TabStack title={t('nav.shop')} large={false} />;
}

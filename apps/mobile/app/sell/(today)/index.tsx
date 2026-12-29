import { SELLER_STEPS, sellerSteps, sellerSummary, localize } from '@lbeldi/shared';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { coopApi } from '@/api';
import { CoopNotice } from '@/parts/coop-notice';
import { SellerSteps } from '@/parts/seller-steps';
import { useStore } from '@/state/store';
import { useMine } from '@/state/use-load';
import { Button, LoadFailed, Loading, Page, Refresh, Section, Stat, Stats, useUi } from '@/ui';

const loadShop = (token: string) =>
  Promise.all([coopApi.get(token), coopApi.orders(token), coopApi.products(token)]);

/** What waits for the cooperative, and how the month went. */
export default function Today() {
  const { t, locale, total } = useStore();
  const { styles } = useUi();
  const { data, failed, refreshing, refresh, reload } = useMine(loadShop);

  if (!data) return failed ? <LoadFailed onRetry={reload} /> : <Loading />;
  const [coop, orders, products] = data;
  const steps = sellerSteps(coop, products);
  const starting = orders.length === 0 && SELLER_STEPS.some((step) => !steps[step]);
  const { toPrepare, salesMad, onSale, lowStock } = sellerSummary(orders, products);

  return (
    <Page refreshControl={<Refresh refreshing={refreshing} onRefresh={refresh} />}>
      <Text accessibilityRole="header" style={styles.h1}>
        {coop.name}
      </Text>
      <CoopNotice coop={coop} />
      {starting && <SellerSteps done={steps} />}
      <Stats>
        <Stat label={t('workspace.sales30')} value={total(salesMad)} />
        <Stat label={t('dashboard.toPrepare')} value={toPrepare.length} />
        <Stat label={t('dashboard.onSale')} value={onSale} />
      </Stats>
      <Section title={t('dashboard.toPrepare')}>
        {toPrepare.length === 0 && (
          <Text style={styles.muted}>{t('dashboard.nothingToPrepare')}</Text>
        )}
        {toPrepare.slice(0, 5).map((order) => (
          <View key={order.id} style={{ gap: 2 }}>
            <Text style={styles.body}>
              {order.items.map((i) => `${i.quantity} × ${localize(i.title, locale)}`).join(', ')}
            </Text>
            <Text style={styles.muted}>
              {[order.reference, order.shippingAddress.city].join(' · ')}
            </Text>
          </View>
        ))}
        {orders.length > 0 && (
          <Button
            variant="quiet"
            title={t('dashboard.toOrders')}
            onPress={() => router.navigate('/sell/orders')}
          />
        )}
      </Section>
      {lowStock.length > 0 && (
        <Section title={t('dashboard.lowStock')}>
          {lowStock.map((product) => (
            <View key={product.id} style={styles.between}>
              <Text style={[styles.body, { flex: 1 }]}>{localize(product.title, locale)}</Text>
              <Text style={styles.muted}>{t('dashboard.stockLeft', { count: product.stock })}</Text>
            </View>
          ))}
        </Section>
      )}
    </Page>
  );
}

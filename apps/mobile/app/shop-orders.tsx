import { ORDER_TRANSITIONS, type OrderDto, type OrderStatus } from '@lbeldi/shared';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import { api } from '@/api';
import { haptics } from '@/device/haptics';
import { OrderCard } from '@/parts/order-card';
import { useStore } from '@/state/store';
import { useLoad } from '@/state/use-load';
import { Button, CardList, LoadFailed, Loading, Message, Refresh } from '@/ui';

/** Cooperative members can follow and advance their orders from the phone. */
export default function ShopOrders() {
  const { t, token } = useStore();
  const [busy, setBusy] = useState<string | null>(null);
  const load = useCallback(
    (): Promise<OrderDto[]> => (token ? api.coopOrders(token) : Promise.resolve([])),
    [token],
  );
  const { data, failed, refreshing, refresh, reload } = useLoad(load);

  if (!token) return <Message icon="person" title={t('auth.signInToContinue')} />;
  if (!data) return failed ? <LoadFailed onRetry={reload} /> : <Loading />;

  const advance = async (order: OrderDto, next: OrderStatus) => {
    setBusy(order.id);
    try {
      await api.updateCoopOrder(token, order.id, next);
      haptics.success();
    } catch {
      haptics.error();
      Alert.alert(t('dashboard.updateFailed'));
    }
    await reload();
    setBusy(null);
  };

  return (
    <CardList
      data={data}
      refreshControl={<Refresh refreshing={refreshing} onRefresh={refresh} />}
      ListEmptyComponent={<Message icon="orders" title={t('dashboard.noOrders')} />}
      renderItem={(item) => (
        <OrderCard
          order={item}
          subtitle={[item.buyer?.name, item.shippingAddress.city].filter(Boolean).join(' · ')}
        >
          {ORDER_TRANSITIONS[item.status]
            .filter((s) => s !== 'CANCELLED')
            .map((next) => (
              <Button
                key={next}
                title={t('dashboard.advanceTo', { status: t(`orderStatus.${next}`) })}
                busy={busy === item.id}
                onPress={() => void advance(item, next)}
              />
            ))}
        </OrderCard>
      )}
    />
  );
}

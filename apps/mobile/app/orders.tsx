import type { OrderDto } from '@lbeldi/shared';
import { router } from 'expo-router';
import { useCallback } from 'react';
import { api } from '@/api';
import { OrderCard } from '@/parts/order-card';
import { useStore } from '@/state/store';
import { useLoad } from '@/state/use-load';
import { CardList, LoadFailed, Loading, Message, Refresh } from '@/ui';

export default function Orders() {
  const { t, token } = useStore();
  const load = useCallback(
    (): Promise<OrderDto[]> => (token ? api.orders(token) : Promise.resolve([])),
    [token],
  );
  const { data, failed, refreshing, refresh, reload } = useLoad(load);

  if (!data) return failed ? <LoadFailed onRetry={reload} /> : <Loading />;
  return (
    <CardList
      data={data}
      refreshControl={<Refresh refreshing={refreshing} onRefresh={refresh} />}
      ListEmptyComponent={
        <Message
          icon="orders"
          title={t('orders.empty')}
          action={{ title: t('common.shopNow'), onPress: () => router.navigate('/shop') }}
        />
      }
      renderItem={(item) => <OrderCard order={item} subtitle={item.cooperative.name} />}
    />
  );
}

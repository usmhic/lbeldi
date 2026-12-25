import type { OrderDto } from '@lbeldi/shared';
import { router } from 'expo-router';
import { useCallback } from 'react';
import { FlatList } from 'react-native';
import { api } from '@/api';
import { OrderCard } from '@/order-card';
import { useStore } from '@/store';
import { LoadFailed, Loading, Message, Refresh } from '@/ui';
import { useUi } from '@/ui-theme';
import { useLoad } from '@/use-load';

export default function Orders() {
  const { t, token } = useStore();
  const { styles } = useUi();
  const load = useCallback(
    (): Promise<OrderDto[]> => (token ? api.orders(token) : Promise.resolve([])),
    [token],
  );
  const { data, failed, refreshing, refresh, reload } = useLoad(load);

  if (!data) return failed ? <LoadFailed onRetry={reload} /> : <Loading />;
  return (
    <FlatList
      style={styles.screen}
      contentInsetAdjustmentBehavior="automatic"
      data={data}
      keyExtractor={(o) => o.id}
      contentContainerStyle={{ padding: 16, gap: 14, flexGrow: 1 }}
      refreshControl={<Refresh refreshing={refreshing} onRefresh={refresh} />}
      ListEmptyComponent={
        <Message
          icon="orders"
          title={t('orders.empty')}
          action={{ title: t('common.shopNow'), onPress: () => router.navigate('/shop') }}
        />
      }
      renderItem={({ item }) => <OrderCard order={item} subtitle={item.cooperative.name} />}
    />
  );
}

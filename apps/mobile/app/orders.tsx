import { type OrderDto, formatMoney, localize } from '@lbeldi/shared';
import { useEffect, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { api } from '@/api';
import { useStore } from '@/store';
import { Screen, styles } from '@/ui';

export default function Orders() {
  const { t, token, locale } = useStore();
  const [orders, setOrders] = useState<OrderDto[]>([]);
  useEffect(() => {
    if (token)
      api
        .orders(token)
        .then(setOrders)
        .catch(() => setOrders([]));
  }, [token]);

  return (
    <Screen>
      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<Text style={styles.muted}>{t('orders.empty')}</Text>}
        renderItem={({ item }) => (
          <View style={[styles.card, { padding: 14, gap: 4 }]}>
            <Text style={[styles.body, { fontWeight: '700' }]}>
              {t('checkout.orderRef', { ref: item.reference })}
            </Text>
            <Text style={styles.muted}>
              {item.cooperative.name} · {t(`orderStatus.${item.status}`)}
            </Text>
            {item.items.map((i) => (
              <Text key={i.productId} style={styles.body}>
                {i.quantity} × {localize(i.title, locale)}
              </Text>
            ))}
            {item.trackingNumber && (
              <Text style={styles.muted}>
                {t('orders.tracking', { number: item.trackingNumber })}
              </Text>
            )}
            <Text style={styles.price}>{formatMoney(item.totalMad, 'MAD', locale)}</Text>
          </View>
        )}
      />
    </Screen>
  );
}

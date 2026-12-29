import { ORDER_TRANSITIONS, type OrderDto, type OrderStatus } from '@lbeldi/shared';
import { useState } from 'react';
import { Alert, Text } from 'react-native';
import { coopApi } from '@/api';
import { useStore } from '@/state/store';
import { useAction } from '@/state/use-action';
import { Button, Field, Notice, useUi } from '@/ui';
import { OrderCard } from './order-card';

/** An order as its cooperative sees it: where it goes, and its next step. */
export function ShopOrder({ order, onMoved }: { order: OrderDto; onMoved: () => Promise<void> }) {
  const { t, token } = useStore();
  const { styles } = useUi();
  const { busy, error, run } = useAction();
  const [tracking, setTracking] = useState('');
  const { fullName, line1, line2, postalCode, city, country, phone } = order.shippingAddress;
  const steps = ORDER_TRANSITIONS[order.status];
  const next = steps.find((status) => status !== 'CANCELLED');

  const move = (status: OrderStatus) =>
    run(async () => {
      if (!token) return;
      const trackingNumber = tracking.trim() || undefined;
      await coopApi.updateOrder(token, order.id, { status, trackingNumber });
      await onMoved();
    });

  const confirmCancel = () =>
    Alert.alert(t('dashboard.cancelOrder'), t('dashboard.cancelOrderHint'), [
      { text: t('common.back'), style: 'cancel' },
      {
        text: t('dashboard.cancelOrder'),
        style: 'destructive',
        onPress: () => void move('CANCELLED'),
      },
    ]);

  return (
    <OrderCard order={order} subtitle={order.buyer?.name ?? ''}>
      <Text selectable style={styles.muted}>
        {[fullName, line1, line2, [postalCode, city].filter(Boolean).join(' '), country, phone]
          .filter(Boolean)
          .join(', ')}
      </Text>
      {error && <Notice tone="danger" icon="alert" text={error} />}
      {next === 'SHIPPED' && (
        <Field
          label={t('dashboard.trackingNumber')}
          value={tracking}
          onChangeText={setTracking}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={80}
          returnKeyType="done"
        />
      )}
      {next && (
        <Button
          title={t('dashboard.advanceTo', { status: t(`orderStatus.${next}`) })}
          busy={busy}
          onPress={() => void move(next)}
        />
      )}
      {steps.includes('CANCELLED') && (
        <Button
          variant="quiet"
          title={t('dashboard.cancelOrder')}
          disabled={busy}
          onPress={confirmCancel}
        />
      )}
    </OrderCard>
  );
}

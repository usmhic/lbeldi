import { type OrderDto, type OrderStatus, formatMoney, localize } from '@lbeldi/shared';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useStore } from './store';
import { Section } from './ui';
import { useUi } from './ui-theme';

const STEPS: OrderStatus[] = ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

/** How far an order has come, readable at a glance and spoken as one sentence. */
function Progress({ status }: { status: OrderStatus }) {
  const { t } = useStore();
  const { colors, styles } = useUi();
  const step = STEPS.indexOf(status);
  const label = t(`orderStatus.${status}`);
  const color = status === 'CANCELLED' ? colors.muted : step < 0 ? colors.warning : colors.olive;
  return (
    <View accessible accessibilityLabel={label} style={{ gap: 8 }}>
      {status === 'CANCELLED' ? null : (
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {STEPS.map((s, i) => (
            <View
              key={s}
              style={{
                flex: 1,
                height: 5,
                borderRadius: 3,
                backgroundColor: i <= step ? colors.olive : colors.line,
              }}
            />
          ))}
        </View>
      )}
      <Text style={[styles.h3, { color }]}>{label}</Text>
    </View>
  );
}

export function OrderCard({
  order,
  subtitle,
  children,
}: {
  order: OrderDto;
  subtitle: string;
  children?: ReactNode;
}) {
  const { t, locale } = useStore();
  const { styles } = useUi();
  return (
    <Section>
      <Progress status={order.status} />
      <View style={{ gap: 4 }}>
        {order.items.map((i) => (
          <Text key={i.productId} style={styles.body}>
            {i.quantity} × {localize(i.title, locale)}
          </Text>
        ))}
      </View>
      {order.trackingNumber ? (
        <Text selectable style={styles.muted}>
          {t('orders.tracking', { number: order.trackingNumber })}
        </Text>
      ) : null}
      <View style={[styles.between, { alignItems: 'flex-end' }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.muted}>{subtitle}</Text>
          <Text selectable style={styles.muted}>
            {t('checkout.orderRef', { ref: order.reference })}
          </Text>
        </View>
        <Text style={styles.price}>{formatMoney(order.totalMad, 'MAD', locale)}</Text>
      </View>
      {children}
    </Section>
  );
}

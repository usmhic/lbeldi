import {
  CURRENCIES,
  LOCALES,
  LOCALE_LABELS,
  ORDER_TRANSITIONS,
  type OrderDto,
  formatMoney,
} from '@lbeldi/shared';
import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { api } from '@/api';
import { useStore } from '@/store';
import { colors } from '@/theme';
import { Button, Screen, styles } from '@/ui';

function Choice<T extends string>({
  options,
  value,
  label,
  onChange,
}: {
  options: readonly T[];
  value: T;
  label: (v: T) => string;
  onChange: (v: T) => void;
}) {
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map((o) => (
        <Pressable
          key={o}
          accessibilityRole="radio"
          accessibilityState={{ checked: o === value }}
          onPress={() => onChange(o)}
          style={{
            paddingHorizontal: 14,
            paddingVertical: 9,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: o === value ? colors.ink : colors.line,
            backgroundColor: o === value ? colors.ink : colors.white,
          }}
        >
          <Text style={{ color: o === value ? colors.white : colors.ink }}>{label(o)}</Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Cooperative members can follow and advance their orders from the phone. */
function CooperativeOrders({ token }: { token: string }) {
  const { t, locale } = useStore();
  const [orders, setOrders] = useState<OrderDto[]>([]);
  const load = useCallback(
    () =>
      api
        .coopOrders(token)
        .then(setOrders)
        .catch(() => setOrders([])),
    [token],
  );
  useEffect(() => void load(), [load]);

  return (
    <View style={{ gap: 10 }}>
      <Text style={styles.h2}>{t('dashboard.orders')}</Text>
      {orders.length === 0 && <Text style={styles.muted}>{t('dashboard.noOrders')}</Text>}
      {orders.map((o) => (
        <View key={o.id} style={[styles.card, { padding: 14, gap: 6, marginBottom: 0 }]}>
          <Text style={[styles.body, { fontWeight: '700' }]}>
            {o.reference} · {t(`orderStatus.${o.status}`)}
          </Text>
          <Text style={styles.muted}>
            {o.buyer?.name} · {o.shippingAddress.city} · {formatMoney(o.totalMad, 'MAD', locale)}
          </Text>
          {ORDER_TRANSITIONS[o.status]
            .filter((s) => s !== 'CANCELLED')
            .map((next) => (
              <Button
                key={next}
                title={t('dashboard.advanceTo', { status: t(`orderStatus.${next}`) })}
                onPress={async () => {
                  await api.updateCoopOrder(token, o.id, next);
                  await load();
                }}
              />
            ))}
        </View>
      ))}
    </View>
  );
}

export default function Account() {
  const { t, user, token, signOut, locale, setLocale, currency, setCurrency } = useStore();
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 18 }}>
        {user ? (
          <View style={{ gap: 10 }}>
            <Text style={styles.h1}>{user.name}</Text>
            <Text style={styles.muted}>{user.email}</Text>
            <Button title={t('nav.orders')} onPress={() => router.push('/orders')} />
            <Button title={t('nav.logout')} variant="ghost" onPress={() => void signOut()} />
          </View>
        ) : (
          <Button title={t('nav.login')} onPress={() => router.push('/login')} />
        )}
        <View style={{ gap: 8 }}>
          <Text style={styles.h2}>{t('common.language')}</Text>
          <Choice
            options={LOCALES}
            value={locale}
            label={(l) => LOCALE_LABELS[l]}
            onChange={setLocale}
          />
        </View>
        <View style={{ gap: 8 }}>
          <Text style={styles.h2}>{t('common.currency')}</Text>
          <Choice options={CURRENCIES} value={currency} label={(c) => c} onChange={setCurrency} />
        </View>
        {user?.role === 'COOP_OWNER' && token && <CooperativeOrders token={token} />}
      </ScrollView>
    </Screen>
  );
}

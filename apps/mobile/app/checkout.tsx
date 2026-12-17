import { type Address, type CheckoutResponse, formatMoney } from '@lbeldi/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, ScrollView, Text, TextInput, View } from 'react-native';
import { api } from '@/api';
import { useStore } from '@/store';
import { colors } from '@/theme';
import { Button, Screen, styles } from '@/ui';

const FIELDS: (keyof Address)[] = ['fullName', 'line1', 'line2', 'city', 'postalCode', 'country', 'phone'];
const REQUIRED: (keyof Address)[] = ['fullName', 'line1', 'city', 'country'];

export default function Checkout() {
  const { t, locale, token, cart, currency, clearCart } = useStore();
  const [address, setAddress] = useState<Partial<Address>>({});
  const [pending, setPending] = useState<CheckoutResponse | null>(null);
  const [done, setDone] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!token) {
    return (
      <Screen>
        <View style={{ padding: 24, gap: 12 }}>
          <Text style={styles.body}>{t('checkout.signInFirst')}</Text>
          <Button title={t('nav.login')} onPress={() => router.push('/login')} />
        </View>
      </Screen>
    );
  }

  if (done) {
    return (
      <Screen>
        <View style={{ padding: 24, gap: 12 }}>
          <Text style={[styles.h2, { color: colors.olive }]}>{t('checkout.success')}</Text>
          {done.map((ref) => <Text key={ref} style={styles.body}>{t('checkout.orderRef', { ref })}</Text>)}
          <Button title={t('nav.orders')} onPress={() => router.replace('/orders')} />
        </View>
      </Screen>
    );
  }

  const placeOrder = async () => {
    setBusy(true);
    setError(null);
    try {
      const result = await api.checkout(token, {
        items: cart.map((l) => ({ productId: l.productId, quantity: l.quantity })),
        shippingAddress: { ...address, country: (address.country ?? '').toUpperCase() } as Address,
        displayCurrency: currency,
      });
      if (result.payment.type === 'redirect' && result.payment.url) {
        await Linking.openURL(result.payment.url);
      }
      setPending(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.error'));
    } finally {
      setBusy(false);
    }
  };

  const pay = async () => {
    if (!pending) return;
    setBusy(true);
    try {
      const result = await api.confirm(token, pending.checkoutId);
      if (result.status === 'SUCCEEDED') {
        clearCart();
        setDone(result.orders.map((o) => o.reference));
      } else {
        setError(t('common.error'));
        setPending(null);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : t('common.error'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 8 }} keyboardShouldPersistTaps="handled">
        {error && <Text style={{ color: colors.danger }}>{error}</Text>}
        {pending ? (
          <View style={{ gap: 12 }}>
            <Text style={styles.h2}>{formatMoney(pending.totalMad, 'MAD', locale)}</Text>
            <Text style={styles.muted}>{t('checkout.testNotice')}</Text>
            <Button title={t('checkout.payNow')} disabled={busy} onPress={pay} />
          </View>
        ) : (
          <>
            <Text style={styles.h2}>{t('checkout.shipping')}</Text>
            {FIELDS.map((f) => (
              <TextInput
                key={f}
                style={styles.input}
                placeholder={t(`checkout.${f}`)}
                value={address[f] ?? ''}
                autoCapitalize={f === 'country' ? 'characters' : 'words'}
                maxLength={f === 'country' ? 2 : 200}
                onChangeText={(v) => setAddress({ ...address, [f]: v })}
              />
            ))}
            <Button
              title={t('checkout.placeOrder')}
              disabled={busy || cart.length === 0 || REQUIRED.some((f) => !address[f]?.trim())}
              onPress={placeOrder}
            />
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

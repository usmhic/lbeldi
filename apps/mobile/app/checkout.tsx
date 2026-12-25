import {
  type Address,
  type CheckoutResponse,
  errorMessageKey,
  formatMoney,
  localize,
} from '@lbeldi/shared';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  type TextInputProps,
  View,
} from 'react-native';
import { api } from '@/api';
import { useStore } from '@/store';
import { colors } from '@/theme';
import { Button, Field, Icon, Notice, Screen, Section, styles } from '@/ui';

/** Native keyboard and autofill hints for each address field. */
const FIELDS: { key: keyof Address; required?: boolean; input: TextInputProps }[] = [
  { key: 'fullName', required: true, input: { autoComplete: 'name', textContentType: 'name' } },
  {
    key: 'line1',
    required: true,
    input: { autoComplete: 'address-line1', textContentType: 'streetAddressLine1' },
  },
  { key: 'line2', input: { autoComplete: 'address-line2', textContentType: 'streetAddressLine2' } },
  {
    key: 'city',
    required: true,
    input: { autoComplete: 'postal-address-locality', textContentType: 'addressCity' },
  },
  {
    key: 'postalCode',
    input: {
      autoComplete: 'postal-code',
      textContentType: 'postalCode',
      keyboardType: 'number-pad',
    },
  },
  {
    key: 'country',
    required: true,
    input: { autoCapitalize: 'characters', maxLength: 2, autoCorrect: false },
  },
  {
    key: 'phone',
    input: { autoComplete: 'tel', textContentType: 'telephoneNumber', keyboardType: 'phone-pad' },
  },
];

type Outcome = { kind: 'pending' } | { kind: 'failed' } | null;

export default function Checkout() {
  const { t, locale, token, cart, currency, price, clearCart, paymentProvider } = useStore();
  const [address, setAddress] = useState<Partial<Address>>({});
  const [pending, setPending] = useState<CheckoutResponse | null>(null);
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [done, setDone] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const testMode = paymentProvider === 'mock';
  const total = cart.reduce((sum, l) => sum + l.priceMad * l.quantity, 0);

  if (!token) {
    return (
      <Screen>
        <View style={{ padding: 24, gap: 16 }}>
          <Text style={styles.body}>{t('checkout.signInFirst')}</Text>
          <Button
            title={t('nav.login')}
            icon="log-in-outline"
            onPress={() => router.push('/login')}
          />
        </View>
      </Screen>
    );
  }

  if (done) {
    return (
      <Screen>
        <View style={{ padding: 24, gap: 16, alignItems: 'center' }}>
          <Icon name="checkmark-circle" size={56} color={colors.olive} />
          <Text style={[styles.h2, { textAlign: 'center' }]}>{t('checkout.success')}</Text>
          {done.map((ref) => (
            <Text key={ref} style={styles.muted}>
              {t('checkout.orderRef', { ref })}
            </Text>
          ))}
          <View style={{ alignSelf: 'stretch' }}>
            <Button title={t('nav.orders')} onPress={() => router.replace('/orders')} />
          </View>
        </View>
      </Screen>
    );
  }

  /** Ask the API whether the bank approved the payment. */
  const check = async (checkout: CheckoutResponse) => {
    setBusy(true);
    setError(null);
    try {
      const result = await api.confirm(token, checkout.checkoutId);
      if (result.status === 'SUCCEEDED') {
        clearCart();
        setDone(result.orders.map((o) => o.reference));
      } else if (result.status === 'PENDING') {
        setOutcome({ kind: 'pending' });
      } else {
        setOutcome({ kind: 'failed' });
        setPending(null);
      }
    } catch (e) {
      setError(t(errorMessageKey(e)));
    } finally {
      setBusy(false);
    }
  };

  const placeOrder = async () => {
    setBusy(true);
    setError(null);
    setOutcome(null);
    try {
      const result = await api.checkout(token, {
        items: cart.map((l) => ({ productId: l.productId, quantity: l.quantity })),
        shippingAddress: { ...address, country: (address.country ?? '').toUpperCase() } as Address,
        displayCurrency: currency,
        locale,
      });
      setPending(result);
      if (result.payment.type === 'redirect' && result.payment.url) {
        // The bank's page opens in the system browser sheet (Safari View Controller or Chrome Custom Tabs),
        // so card details are typed on the gateway's own page, never in the app.
        const browser = await WebBrowser.openBrowserAsync(result.payment.url, {
          dismissButtonStyle: 'done',
          enableBarCollapsing: true,
        });
        setBusy(false);
        if (browser.type !== 'opened') await check(result);
      }
    } catch (e) {
      setError(t(errorMessageKey(e, { 409: 'errors.cartChanged' })));
    } finally {
      setBusy(false);
    }
  };

  const missing = FIELDS.some((f) => f.required && !address[f.key]?.trim());

  return (
    <Screen>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ padding: 16, gap: 16 }}
          keyboardShouldPersistTaps="handled"
        >
          {error && <Notice tone="danger" icon="alert-circle-outline" text={error} />}
          {outcome?.kind === 'failed' && (
            <Notice tone="danger" icon="close-circle-outline" text={t('checkout.failed')} />
          )}

          <Section title={t('cart.summary')}>
            {cart.map((line) => (
              <View key={line.productId} style={{ flexDirection: 'row', gap: 12 }}>
                <Text style={[styles.body, { flex: 1 }]} numberOfLines={2}>
                  {line.quantity} × {localize(line.title, locale)}
                </Text>
                <Text style={styles.body}>{price(line.priceMad * line.quantity)}</Text>
              </View>
            ))}
            <View style={{ height: 1, backgroundColor: colors.line }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={[styles.h2, { fontSize: 17 }]}>{t('cart.total')}</Text>
              <Text style={[styles.h2, { fontSize: 17 }]}>
                {formatMoney(pending?.totalMad ?? total, 'MAD', locale)}
              </Text>
            </View>
          </Section>

          {pending ? (
            <Section title={t('checkout.payment')}>
              {testMode ? (
                <>
                  <Notice tone="warning" icon="flask-outline" text={t('checkout.testNotice')} />
                  <Button
                    title={t('checkout.payNow')}
                    icon="lock-closed-outline"
                    busy={busy}
                    onPress={() => void check(pending)}
                  />
                </>
              ) : (
                <>
                  <Notice
                    tone="info"
                    icon="lock-closed-outline"
                    text={t('checkout.securePayment')}
                  />
                  {outcome?.kind === 'pending' && (
                    <Notice tone="warning" icon="time-outline" text={t('checkout.stillPending')} />
                  )}
                  <Button
                    title={t('checkout.checkStatus')}
                    icon="refresh-outline"
                    busy={busy}
                    onPress={() => void check(pending)}
                  />
                  {pending.payment.url ? (
                    <Button
                      title={t('checkout.continueToPayment')}
                      variant="ghost"
                      onPress={() =>
                        void WebBrowser.openBrowserAsync(pending.payment.url!).then(() =>
                          check(pending),
                        )
                      }
                    />
                  ) : null}
                </>
              )}
            </Section>
          ) : (
            <Section title={t('checkout.shipping')}>
              {FIELDS.map((f) => (
                <Field
                  key={f.key}
                  label={t(`checkout.${f.key}`)}
                  required={f.required}
                  value={address[f.key] ?? ''}
                  autoCapitalize="words"
                  maxLength={200}
                  returnKeyType="next"
                  {...f.input}
                  onChangeText={(v) => setAddress({ ...address, [f.key]: v })}
                />
              ))}
              <Notice
                tone={testMode ? 'warning' : 'info'}
                icon="lock-closed-outline"
                text={testMode ? t('checkout.testNotice') : t('checkout.securePayment')}
              />
              <Button
                title={t('checkout.continueToPayment')}
                icon="arrow-forward"
                busy={busy}
                disabled={cart.length === 0 || missing}
                onPress={placeOrder}
              />
            </Section>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

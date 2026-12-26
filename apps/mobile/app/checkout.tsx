import {
  type Address,
  type CheckoutResponse,
  errorMessageKey,
  formatMoney,
  localize,
} from '@lbeldi/shared';
import { getLocales } from 'expo-localization';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { ScrollView, Text, type TextInput, type TextInputProps, View } from 'react-native';
import { api } from '@/api';
import { haptics } from '@/haptics';
import { useStore } from '@/store';
import { BottomBar, Button, Field, FormPage, Message, Notice, Section } from '@/ui';
import { useUi } from '@/ui-theme';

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
      // Letters too: many countries have them in their postal codes.
      autoCapitalize: 'characters',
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
  const { colors, styles } = useUi();
  // The phone knows its country, so most people never have to type the code.
  const [address, setAddress] = useState<Partial<Address>>(() => ({
    country: getLocales()[0]?.regionCode ?? 'MA',
  }));
  const fields = useRef<Partial<Record<keyof Address, ComponentRef<typeof TextInput> | null>>>({});
  const [pending, setPending] = useState<CheckoutResponse | null>(null);
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [done, setDone] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // People who ordered before find their last address filled in, unless they already started typing.
  const typed = useRef(false);
  useEffect(() => {
    if (!token) return;
    let left = false;
    api
      .orders(token)
      .then(([last]) => {
        if (last && !left && !typed.current) setAddress(last.shippingAddress);
      })
      .catch(() => {}); // Then they type it, like the first time.
    return () => {
      left = true;
    };
  }, [token]);
  const testMode = paymentProvider === 'mock';
  const total = cart.reduce((sum, l) => sum + l.priceMad * l.quantity, 0);

  if (!token) {
    return (
      <View style={styles.screen}>
        <Message
          icon="person"
          title={t('checkout.signInFirst')}
          action={{ title: t('nav.login'), onPress: () => router.push('/login') }}
        />
      </View>
    );
  }

  if (done) {
    return (
      <View style={styles.screen}>
        <Message
          icon="done"
          color={colors.olive}
          title={t('checkout.success')}
          action={{ title: t('nav.orders'), onPress: () => router.replace('/orders') }}
        >
          <View>
            {done.map((ref) => (
              <Text key={ref} selectable style={[styles.muted, { textAlign: 'center' }]}>
                {t('checkout.orderRef', { ref })}
              </Text>
            ))}
          </View>
        </Message>
      </View>
    );
  }

  /** Ask the API whether the bank approved the payment. */
  const check = async (checkout: CheckoutResponse) => {
    setBusy(true);
    setError(null);
    try {
      const result = await api.confirm(token, checkout.checkoutId);
      if (result.status === 'SUCCEEDED') {
        haptics.success();
        clearCart();
        setDone(result.orders.map((o) => o.reference));
      } else if (result.status === 'PENDING') {
        setOutcome({ kind: 'pending' });
      } else {
        haptics.error();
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
    <FormPage>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 16, gap: 16 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
      >
        {error && <Notice tone="danger" icon="alert" text={error} />}
        {outcome?.kind === 'failed' && (
          <Notice tone="danger" icon="failed" text={t('checkout.failed')} />
        )}

        <Section title={t('cart.summary')}>
          {cart.map((line) => (
            <View key={line.productId} style={styles.between}>
              <Text style={[styles.body, { flex: 1 }]} numberOfLines={2}>
                {line.quantity} × {localize(line.title, locale)}
              </Text>
              <Text style={styles.body}>{price(line.priceMad * line.quantity)}</Text>
            </View>
          ))}
        </Section>

        {pending ? (
          <Section title={t('checkout.payment')}>
            {testMode ? (
              <Notice tone="warning" icon="test" text={t('checkout.testNotice')} />
            ) : (
              <>
                <Notice icon="lock" text={t('checkout.securePayment')} />
                {outcome?.kind === 'pending' && (
                  <Notice tone="warning" icon="clock" text={t('checkout.stillPending')} />
                )}
                {pending.payment.url ? (
                  <Button
                    title={t('checkout.continueToPayment')}
                    variant="quiet"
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
            {FIELDS.map((f, i) => {
              const next = FIELDS[i + 1];
              return (
                <Field
                  key={f.key}
                  ref={(node) => {
                    fields.current[f.key] = node;
                  }}
                  label={t(`checkout.${f.key}`)}
                  required={f.required}
                  value={address[f.key] ?? ''}
                  autoCapitalize="words"
                  maxLength={200}
                  returnKeyType={next ? 'next' : 'done'}
                  submitBehavior={next ? 'submit' : 'blurAndSubmit'}
                  onSubmitEditing={() => next && fields.current[next.key]?.focus()}
                  {...f.input}
                  onChangeText={(v) => {
                    typed.current = true;
                    setAddress((a) => ({ ...a, [f.key]: v }));
                  }}
                />
              );
            })}
            <Notice
              tone={testMode ? 'warning' : 'info'}
              icon={testMode ? 'test' : 'lock'}
              text={testMode ? t('checkout.testNotice') : t('checkout.securePayment')}
            />
          </Section>
        )}
      </ScrollView>
      <BottomBar>
        <View>
          <Text style={styles.muted}>{t('cart.total')}</Text>
          <Text style={styles.h3}>{formatMoney(pending?.totalMad ?? total, 'MAD', locale)}</Text>
        </View>
        {pending ? (
          <Button
            style={{ flex: 1 }}
            title={t(testMode ? 'checkout.payNow' : 'checkout.checkStatus')}
            icon={testMode ? 'lock' : 'refresh'}
            busy={busy}
            onPress={() => void check(pending)}
          />
        ) : (
          <Button
            style={{ flex: 1 }}
            title={t('checkout.continueToPayment')}
            busy={busy}
            disabled={cart.length === 0 || missing}
            onPress={placeOrder}
          />
        )}
      </BottomBar>
    </FormPage>
  );
}

import { type Address, type CheckoutResponse, errorMessageKey, localize } from '@lbeldi/shared';
import { getLocales } from 'expo-localization';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { api } from '@/api';
import { haptics } from '@/device/haptics';
import { AddressFields, isComplete } from '@/parts/address-fields';
import { useStore } from '@/state/store';
import { BottomBar, Button, FormPage, Message, Notice, Page, Section, useUi } from '@/ui';

type Outcome = { kind: 'pending' } | { kind: 'failed' } | null;

export default function Checkout() {
  const { t, locale, token, cart, currency, price, charged, clearCart, paymentProvider } =
    useStore();
  const { colors, styles } = useUi();
  // The phone knows its country, so most people never have to type the code.
  const [address, setAddress] = useState<Partial<Address>>(() => ({
    country: getLocales()[0]?.regionCode ?? 'MA',
  }));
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
          action={{ title: t('nav.login'), onPress: () => router.push('/login?stay=1') }}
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

  return (
    <FormPage>
      <Page keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">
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
            <AddressFields
              address={address}
              onChange={(change) => {
                typed.current = true;
                setAddress((a) => ({ ...a, ...change }));
              }}
            />
            <Notice
              tone={testMode ? 'warning' : 'info'}
              icon={testMode ? 'test' : 'lock'}
              text={testMode ? t('checkout.testNotice') : t('checkout.securePayment')}
            />
          </Section>
        )}
      </Page>
      <BottomBar>
        <View>
          <Text style={styles.muted}>{t('cart.total')}</Text>
          <Text style={styles.h3}>{charged(pending?.totalMad ?? total)}</Text>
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
            disabled={cart.length === 0 || !isComplete(address)}
            onPress={placeOrder}
          />
        )}
      </BottomBar>
    </FormPage>
  );
}

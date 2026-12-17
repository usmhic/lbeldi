import { formatMoney, localize } from '@lbeldi/shared';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useStore } from '@/store';
import { Button, Screen, styles } from '@/ui';

export default function Cart() {
  const { t, locale, cart, price, setQuantity, currency } = useStore();
  const total = cart.reduce((sum, l) => sum + l.priceMad * l.quantity, 0);

  if (cart.length === 0) {
    return (
      <Screen>
        <View style={{ padding: 24 }}>
          <Text style={styles.muted}>{t('cart.empty')}</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        {cart.map((line) => (
          <View key={line.productId} style={[styles.card, { padding: 14, gap: 6, marginBottom: 0 }]}>
            <Text style={[styles.body, { fontWeight: '600' }]}>{localize(line.title, locale)}</Text>
            <Text style={styles.muted}>{line.cooperativeName}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <Pressable onPress={() => setQuantity(line.productId, line.quantity - 1)}><Text style={styles.h2}>−</Text></Pressable>
              <Text style={styles.body}>{line.quantity}</Text>
              <Pressable onPress={() => setQuantity(line.productId, line.quantity + 1)}><Text style={styles.h2}>+</Text></Pressable>
              <Text style={[styles.price, { marginStart: 'auto' }]}>{price(line.priceMad * line.quantity)}</Text>
            </View>
          </View>
        ))}
        <View style={{ gap: 6, marginTop: 8 }}>
          <Text style={styles.h2}>{t('cart.subtotal')}: {price(total)}</Text>
          {currency !== 'MAD' && <Text style={styles.muted}>{t('cart.chargedInMad', { amount: formatMoney(total, 'MAD', locale) })}</Text>}
        </View>
        <Button title={t('cart.checkout')} onPress={() => router.push('/checkout')} />
      </ScrollView>
    </Screen>
  );
}

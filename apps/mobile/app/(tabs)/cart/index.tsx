import { formatMoney, localize } from '@lbeldi/shared';
import { router } from 'expo-router';
import { Alert, ScrollView, Text, View } from 'react-native';
import { haptics } from '@/haptics';
import { Icon, type IconName } from '@/icon';
import { type CartLine, useStore } from '@/store';
import { Art, Button, Message, Notice, Section, Touch } from '@/ui';
import { useUi } from '@/ui-theme';

function RoundButton({
  icon,
  label,
  onPress,
  disabled,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { styles } = useUi();
  return (
    <Touch
      accessibilityLabel={label}
      hitSlop={6}
      disabled={disabled}
      onPress={onPress}
      style={[styles.center, { width: 40, height: 40, borderRadius: 20, overflow: 'hidden' }]}
    >
      <Icon name={icon} size={18} />
    </Touch>
  );
}

/** One control for the amount: at one, the minus becomes a bin. */
function Quantity({ line, title }: { line: CartLine; title: string }) {
  const { t, setQuantity } = useStore();
  const { colors, styles } = useUi();
  const last = line.quantity <= 1;
  const change = (quantity: number) => {
    haptics.select();
    setQuantity(line.productId, quantity);
  };
  const remove = () =>
    Alert.alert(t('cart.remove'), title, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('cart.remove'), style: 'destructive', onPress: () => change(0) },
    ]);
  return (
    <View style={[styles.row, { borderRadius: 999, backgroundColor: colors.woolDark }]}>
      <RoundButton
        icon={last ? 'delete' : 'remove'}
        label={last ? `${t('cart.remove')} ${title}` : t('cart.decrease')}
        onPress={last ? remove : () => change(line.quantity - 1)}
      />
      <Text
        accessibilityLabel={`${t('cart.quantity')} ${line.quantity}`}
        style={[
          styles.body,
          { minWidth: 24, textAlign: 'center', fontVariant: ['tabular-nums'], fontWeight: '600' },
        ]}
      >
        {line.quantity}
      </Text>
      <RoundButton
        icon="add"
        label={t('cart.increase')}
        onPress={() => change(line.quantity + 1)}
        disabled={line.quantity >= line.stock}
      />
    </View>
  );
}

export default function Cart() {
  const { t, locale, cart, price, currency } = useStore();
  const { colors, styles } = useUi();
  const total = cart.reduce((sum, l) => sum + l.priceMad * l.quantity, 0);
  const coops = [...new Set(cart.map((l) => l.cooperativeName))];

  return (
    <ScrollView
      style={styles.screen}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 16, gap: 16, flexGrow: 1 }}
    >
      {cart.length === 0 ? (
        <Message
          icon="bag"
          title={t('cart.empty')}
          action={{ title: t('cart.continueShopping'), onPress: () => router.navigate('/shop') }}
        />
      ) : (
        <>
          {coops.length > 1 && <Notice icon="info" text={t('cart.splitNotice')} />}
          {coops.map((coop) => (
            <Section key={coop}>
              <View style={[styles.row, { gap: 6 }]}>
                <Icon name="verified" size={16} color={colors.majorelle} />
                <Text style={[styles.muted, { flex: 1, color: colors.ink, fontWeight: '600' }]}>
                  {coop}
                </Text>
              </View>
              {cart
                .filter((l) => l.cooperativeName === coop)
                .map((line) => {
                  const title = localize(line.title, locale);
                  return (
                    <View key={line.productId} style={[styles.row, { gap: 14 }]}>
                      <Art
                        seed={line.productId}
                        src={line.image}
                        style={{ width: 80, height: 80, borderRadius: 14 }}
                      />
                      <View style={{ flex: 1, gap: 8 }}>
                        <Text style={styles.body} numberOfLines={2}>
                          {title}
                        </Text>
                        <View style={[styles.between, { alignItems: 'center' }]}>
                          <Quantity line={line} title={title} />
                          <Text style={[styles.body, { fontWeight: '600' }]}>
                            {price(line.priceMad * line.quantity)}
                          </Text>
                        </View>
                      </View>
                    </View>
                  );
                })}
            </Section>
          ))}
          <Section>
            <View style={styles.between}>
              <Text style={styles.h2}>{t('cart.total')}</Text>
              <Text style={styles.h2}>{price(total)}</Text>
            </View>
            {currency !== 'MAD' && (
              <Text style={styles.muted}>
                {t('cart.chargedInMad', { amount: formatMoney(total, 'MAD', locale) })}
              </Text>
            )}
            <Text style={styles.muted}>{t('cart.shippingNote')}</Text>
            <Button
              title={t('cart.checkout')}
              icon="lock"
              onPress={() => router.push('/checkout')}
            />
          </Section>
        </>
      )}
    </ScrollView>
  );
}

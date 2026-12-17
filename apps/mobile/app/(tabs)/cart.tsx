import { formatMoney, localize } from '@lbeldi/shared';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useStore } from '@/store';
import { colors } from '@/theme';
import { Art, Button, Icon, type IconName, Notice, Screen, Section, styles } from '@/ui';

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
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.35 : pressed ? 0.6 : 1,
      })}
    >
      <Icon name={icon} size={18} color={colors.ink} />
    </Pressable>
  );
}

export default function Cart() {
  const { t, locale, cart, price, setQuantity, currency } = useStore();
  const total = cart.reduce((sum, l) => sum + l.priceMad * l.quantity, 0);

  if (cart.length === 0) {
    return (
      <Screen>
        <View
          style={{ flex: 1, padding: 32, gap: 16, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="bag-handle-outline" size={48} color={colors.muted} />
          <Text style={[styles.body, { textAlign: 'center', color: colors.muted }]}>
            {t('cart.empty')}
          </Text>
          <Button
            title={t('cart.continueShopping')}
            variant="ghost"
            onPress={() => router.navigate('/shop')}
          />
        </View>
      </Screen>
    );
  }

  const coops = [...new Set(cart.map((l) => l.cooperativeName))];

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 16 }}>
        {coops.length > 1 && (
          <Notice tone="info" icon="information-circle-outline" text={t('cart.splitNotice')} />
        )}
        {coops.map((coop) => (
          <Section key={coop}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name="shield-checkmark-outline" size={16} color={colors.majorelle} />
              <Text style={[styles.body, { fontWeight: '600' }]}>{coop}</Text>
            </View>
            {cart
              .filter((l) => l.cooperativeName === coop)
              .map((line) => {
                const title = localize(line.title, locale);
                return (
                  <View
                    key={line.productId}
                    style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}
                  >
                    <Art
                      seed={line.productId}
                      src={line.image}
                      style={{ width: 64, height: 64, borderRadius: 12 }}
                    />
                    <View style={{ flex: 1, gap: 6 }}>
                      <Text style={styles.body} numberOfLines={2}>
                        {title}
                      </Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            borderWidth: 1,
                            borderColor: colors.line,
                            borderRadius: 999,
                          }}
                        >
                          <RoundButton
                            icon="remove"
                            label={t('cart.decrease')}
                            onPress={() => setQuantity(line.productId, line.quantity - 1)}
                            disabled={line.quantity <= 1}
                          />
                          <Text
                            accessibilityLabel={`${t('cart.quantity')} ${line.quantity}`}
                            style={[styles.body, { minWidth: 22, textAlign: 'center' }]}
                          >
                            {line.quantity}
                          </Text>
                          <RoundButton
                            icon="add"
                            label={t('cart.increase')}
                            onPress={() => setQuantity(line.productId, line.quantity + 1)}
                            disabled={line.quantity >= line.stock}
                          />
                        </View>
                        <RoundButton
                          icon="trash-outline"
                          label={`${t('cart.remove')} ${title}`}
                          onPress={() => setQuantity(line.productId, 0)}
                        />
                        <Text style={[styles.body, { fontWeight: '600', marginStart: 'auto' }]}>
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
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={[styles.h2, { fontSize: 17 }]}>{t('cart.total')}</Text>
            <Text style={[styles.h2, { fontSize: 17 }]}>{price(total)}</Text>
          </View>
          {currency !== 'MAD' && (
            <Text style={styles.muted}>
              {t('cart.chargedInMad', { amount: formatMoney(total, 'MAD', locale) })}
            </Text>
          )}
          <Text style={styles.muted}>{t('cart.shippingNote')}</Text>
          <Button
            title={t('cart.checkout')}
            icon="lock-closed-outline"
            onPress={() => router.push('/checkout')}
          />
        </Section>
      </ScrollView>
    </Screen>
  );
}

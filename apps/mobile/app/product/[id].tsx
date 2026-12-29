import { localize } from '@lbeldi/shared';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { api } from '@/api';
import { haptics } from '@/device/haptics';
import { Gallery } from '@/parts/gallery';
import { VerifiedBadge } from '@/parts/verified-badge';
import { useStore } from '@/state/store';
import { useLoad } from '@/state/use-load';
import {
  BottomBar,
  Button,
  CardLink,
  Icon,
  LoadFailed,
  Loading,
  Section,
  useUi,
  WithPicture,
} from '@/ui';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, locale, price, addToCart, cart, home } = useStore();
  const { colors, styles } = useUi();
  const [added, setAdded] = useState(false);
  const { data: product, failed, reload } = useLoad(useCallback(() => api.product(id), [id]));

  // The button says "Added" for a moment, then is ready for another one.
  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(timer);
  }, [added]);

  if (!product) return failed ? <LoadFailed onRetry={reload} /> : <Loading />;
  const title = localize(product.title, locale);
  const description = localize(product.description, locale);
  const howItsMade = localize(product.howItsMade, locale);
  const inCart = cart.find((l) => l.productId === product.id)?.quantity ?? 0;

  const add = () => {
    addToCart({
      productId: product.id,
      quantity: 1,
      title: product.title as Record<string, string>,
      priceMad: product.priceMad,
      cooperativeName: product.cooperative.name,
      stock: product.stock,
      image: product.images[0] ?? null,
    });
    haptics.success();
    setAdded(true);
  };

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: t(`categories.${product.category}`) }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <WithPicture
          picture={(size) => (
            <Gallery seed={product.id} images={product.images} label={title} {...size} />
          )}
        >
          <View style={{ gap: 6 }}>
            <Text accessibilityRole="header" style={styles.h1}>
              {title}
            </Text>
            <Text style={styles.muted}>
              {product.stock > 0
                ? t('product.inStock', { count: product.stock })
                : t('product.outOfStock')}
              {' · '}
              {t('product.shipsFrom', { region: t(`regions.${product.cooperative.region}`) })}
            </Text>
          </View>
          {description ? <Text style={styles.body}>{description}</Text> : null}
          {howItsMade ? (
            <Section title={t('product.howItsMade')}>
              <Text style={styles.body}>{howItsMade}</Text>
            </Section>
          ) : null}
          <CardLink
            href={{ pathname: '/cooperative/[slug]', params: { slug: product.cooperative.slug } }}
            style={{ padding: 16, gap: 12, flexDirection: 'row', alignItems: 'center' }}
          >
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={styles.muted}>{t('product.aboutMaker')}</Text>
              <Text style={styles.h2}>{product.cooperative.name}</Text>
              <VerifiedBadge status={product.cooperative.status} />
            </View>
            <Icon name="next" size={18} color={colors.muted} />
          </CardLink>
          <View style={[styles.row, { gap: 8 }]}>
            <Icon name="lock" size={16} color={colors.muted} />
            <Text style={[styles.muted, { flex: 1 }]}>{t('product.secureNote')}</Text>
          </View>
        </WithPicture>
      </ScrollView>
      <BottomBar>
        <Text style={[styles.h2, { flexShrink: 1 }]}>{price(product.priceMad)}</Text>
        {/* A cooperative looks at its page like a buyer, but has no cart. */}
        {home === 'sell' ? null : inCart >= product.stock && product.stock > 0 ? (
          <Button
            style={{ flex: 1 }}
            icon="bag"
            title={t('nav.cart')}
            onPress={() => router.navigate('/cart')}
          />
        ) : (
          <Button
            style={{ flex: 1 }}
            icon={added ? 'check' : product.stock > 0 ? 'bag' : undefined}
            title={
              product.stock === 0
                ? t('product.outOfStock')
                : added
                  ? t('common.added')
                  : t('common.addToCart')
            }
            disabled={product.stock === 0}
            onPress={add}
          />
        )}
      </BottomBar>
    </View>
  );
}

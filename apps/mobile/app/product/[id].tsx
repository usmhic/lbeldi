import { localize } from '@lbeldi/shared';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { api } from '@/api';
import { haptics } from '@/haptics';
import { Icon } from '@/icon';
import { useStore } from '@/store';
import {
  Art,
  BottomBar,
  Button,
  CardLink,
  LoadFailed,
  Loading,
  Section,
  VerifiedBadge,
} from '@/ui';
import { useUi } from '@/ui-theme';
import { useLoad } from '@/use-load';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, locale, price, addToCart, cart } = useStore();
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
        <Gallery seed={product.id} images={product.images} label={title} />
        <View style={{ padding: 16, gap: 16 }}>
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
        </View>
      </ScrollView>
      <BottomBar>
        <Text style={[styles.h2, { flexShrink: 1 }]}>{price(product.priceMad)}</Text>
        {inCart >= product.stock && product.stock > 0 ? (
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

/** Swipeable product photos with a dot for each; a woven placeholder when there are none. */
function Gallery({ seed, images, label }: { seed: string; images: string[]; label: string }) {
  const { width } = useWindowDimensions();
  const { colors, styles } = useUi();
  const [page, setPage] = useState(0);
  const height = Math.min(width, 420);
  if (images.length <= 1)
    return <Art seed={seed} src={images[0]} label={label} style={{ height }} />;
  return (
    <View>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={32}
        onScroll={(e) => setPage(Math.round(Math.abs(e.nativeEvent.contentOffset.x) / width))}
      >
        {images.map((src, i) => (
          <Art
            key={src}
            seed={seed}
            src={src}
            label={`${label} (${i + 1}/${images.length})`}
            style={{ width, height }}
          />
        ))}
      </ScrollView>
      <View style={[styles.row, { justifyContent: 'center', gap: 6, paddingTop: 12 }]}>
        {images.map((src, i) => (
          <View
            key={src}
            style={{
              width: i === page ? 18 : 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: i === page ? colors.madder : colors.line,
            }}
          />
        ))}
      </View>
    </View>
  );
}

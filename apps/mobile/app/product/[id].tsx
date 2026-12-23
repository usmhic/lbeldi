import { type ProductDto, localize } from '@lbeldi/shared';
import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { api } from '@/api';
import { useStore } from '@/store';
import { colors } from '@/theme';
import { Art, Button, Icon, Loading, Screen, VerifiedBadge, styles } from '@/ui';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, locale, price, addToCart } = useStore();
  const [product, setProduct] = useState<ProductDto | null>(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    api
      .product(id)
      .then(setProduct)
      .catch(() => setProduct(null));
  }, [id]);

  if (!product) return <Loading />;
  const title = localize(product.title, locale);

  return (
    <Screen>
      <Stack.Screen options={{ title }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <Gallery seed={product.id} images={product.images} label={title} />
        <View style={{ padding: 16, gap: 10 }}>
          <Text
            style={[
              styles.muted,
              {
                textTransform: 'uppercase',
                letterSpacing: 0.6,
                color: colors.madder,
                fontWeight: '600',
                fontSize: 12,
              },
            ]}
          >
            {t(`categories.${product.category}`)}
          </Text>
          <Text style={styles.h1}>{title}</Text>
          <Text style={[styles.h2, { fontSize: 22 }]}>{price(product.priceMad)}</Text>
          <Text style={styles.muted}>
            {product.stock > 0
              ? t('product.inStock', { count: product.stock })
              : t('product.outOfStock')}
          </Text>
          {product.stock > 0 && (
            <Button
              icon={added ? 'checkmark' : 'bag-add-outline'}
              title={added ? t('common.added') : t('common.addToCart')}
              onPress={() => {
                addToCart({
                  productId: product.id,
                  quantity: 1,
                  title: product.title as Record<string, string>,
                  priceMad: product.priceMad,
                  cooperativeName: product.cooperative.name,
                  stock: product.stock,
                  image: product.images[0] ?? null,
                });
                setAdded(true);
              }}
            />
          )}
          <View style={{ gap: 8, paddingVertical: 4 }}>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <Icon name="lock-closed-outline" size={16} color={colors.muted} />
              <Text style={styles.muted}>{t('product.secureNote')}</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
              <Icon name="cube-outline" size={16} color={colors.muted} />
              <Text style={styles.muted}>
                {t('product.shipsFrom', { region: t(`regions.${product.cooperative.region}`) })}
              </Text>
            </View>
          </View>
          {localize(product.description, locale) ? (
            <Text style={styles.body}>{localize(product.description, locale)}</Text>
          ) : null}
          {localize(product.howItsMade, locale) ? (
            <View
              style={{ backgroundColor: colors.woolDark, borderRadius: 14, padding: 14, gap: 6 }}
            >
              <Text style={styles.h2}>{t('product.howItsMade')}</Text>
              <Text style={styles.body}>{localize(product.howItsMade, locale)}</Text>
            </View>
          ) : null}
          <Link
            href={{ pathname: '/cooperative/[slug]', params: { slug: product.cooperative.slug } }}
            asChild
          >
            <Pressable
              accessibilityRole="link"
              style={[
                styles.card,
                { padding: 14, gap: 6, flexDirection: 'row', alignItems: 'center' },
              ]}
            >
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={styles.muted}>{t('product.aboutMaker')}</Text>
                <Text style={styles.h2}>{product.cooperative.name}</Text>
                <VerifiedBadge status={product.cooperative.status} />
                <Text style={{ color: colors.madder, fontWeight: '600' }}>
                  {t('common.viewStory')}
                </Text>
              </View>
              <Icon name="chevron-forward" size={20} color={colors.muted} />
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    </Screen>
  );
}

/** Swipeable product photos; a single placeholder when there are none. */
function Gallery({ seed, images, label }: { seed: string; images: string[]; label: string }) {
  const { width } = useWindowDimensions();
  if (images.length <= 1)
    return <Art seed={seed} src={images[0]} label={label} style={{ height: 300 }} />;
  return (
    <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
      {images.map((src, i) => (
        <Art
          key={src}
          seed={seed}
          src={src}
          label={`${label} (${i + 1}/${images.length})`}
          style={{ width, height: 300 }}
        />
      ))}
    </ScrollView>
  );
}

import { type ProductDto, localize } from '@lbeldi/shared';
import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { api } from '@/api';
import { useStore } from '@/store';
import { colors } from '@/theme';
import { Art, Button, Loading, Screen, VerifiedBadge, styles } from '@/ui';

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, locale, price, addToCart } = useStore();
  const [product, setProduct] = useState<ProductDto | null>(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    api.product(id).then(setProduct).catch(() => setProduct(null));
  }, [id]);

  if (!product) return <Loading />;
  const title = localize(product.title, locale);

  return (
    <Screen>
      <Stack.Screen options={{ title }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <Art seed={product.id} label={title} style={{ height: 260 }} />
        <View style={{ padding: 16, gap: 10 }}>
          <Text style={styles.muted}>{t(`categories.${product.category}`)}</Text>
          <Text style={styles.h1}>{title}</Text>
          <Text style={[styles.price, { fontSize: 22 }]}>{price(product.priceMad)}</Text>
          <Text style={styles.muted}>{product.stock > 0 ? t('product.inStock', { count: product.stock }) : t('product.outOfStock')}</Text>
          {product.stock > 0 && (
            <Button
              title={added ? t('common.added') : t('common.addToCart')}
              onPress={() => {
                addToCart({
                  productId: product.id,
                  quantity: 1,
                  title: product.title as Record<string, string>,
                  priceMad: product.priceMad,
                  cooperativeName: product.cooperative.name,
                  stock: product.stock,
                });
                setAdded(true);
              }}
            />
          )}
          {localize(product.description, locale) ? <Text style={styles.body}>{localize(product.description, locale)}</Text> : null}
          {localize(product.howItsMade, locale) ? (
            <View style={{ backgroundColor: colors.sandDark, borderRadius: 14, padding: 14, gap: 6 }}>
              <Text style={styles.h2}>{t('product.howItsMade')}</Text>
              <Text style={styles.body}>{localize(product.howItsMade, locale)}</Text>
            </View>
          ) : null}
          <Link href={{ pathname: '/cooperative/[slug]', params: { slug: product.cooperative.slug } }} asChild>
            <Pressable style={[styles.card, { padding: 14, gap: 6 }]}>
              <Text style={styles.muted}>{t('product.madeBy')}</Text>
              <Text style={styles.h2}>{product.cooperative.name}</Text>
              <VerifiedBadge status={product.cooperative.status} />
              <Text style={{ color: colors.clay, fontWeight: '600' }}>{t('common.viewStory')}</Text>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    </Screen>
  );
}

import { PRODUCT_CATEGORIES, type ProductDto, localize } from '@lbeldi/shared';
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { api } from '@/api';
import { useStore } from '@/store';
import { colors } from '@/theme';
import { Art, Icon, Screen, styles } from '@/ui';

export default function Shop() {
  const { t, locale, price } = useStore();
  const [category, setCategory] = useState<string | undefined>();
  const [q, setQ] = useState('');
  const [products, setProducts] = useState<ProductDto[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      api
        .products({ category, q: q.trim() || undefined })
        .then((r) => setProducts(r.items))
        .catch(() => setProducts([]));
    }, 250);
    return () => clearTimeout(timer);
  }, [category, q]);

  return (
    <Screen>
      <View style={{ padding: 16, paddingBottom: 0 }}>
        <View style={{ justifyContent: 'center', marginBottom: 12 }}>
          <TextInput
            style={[styles.input, { paddingStart: 40 }]}
            placeholder={t('common.search')}
            placeholderTextColor={colors.muted}
            accessibilityLabel={t('common.search')}
            returnKeyType="search"
            clearButtonMode="while-editing"
            value={q}
            onChangeText={setQ}
          />
          <View style={{ position: 'absolute', start: 14 }} pointerEvents="none">
            <Icon name="search" size={18} color={colors.muted} />
          </View>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingBottom: 12 }}
        >
          {[undefined, ...PRODUCT_CATEGORIES].map((c) => (
            <Pressable
              key={c ?? 'all'}
              accessibilityRole="button"
              accessibilityState={{ selected: category === c }}
              onPress={() => setCategory(c)}
              style={{
                borderWidth: 1,
                borderColor: category === c ? colors.ink : colors.line,
                paddingHorizontal: 14,
                paddingVertical: 7,
                borderRadius: 999,
                backgroundColor: category === c ? colors.ink : colors.white,
              }}
            >
              <Text style={{ color: category === c ? colors.white : colors.ink }}>
                {c ? t(`categories.${c}`) : t('common.all')}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <FlatList
        data={products}
        numColumns={2}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: 16, paddingTop: 0 }}
        columnWrapperStyle={{ gap: 12 }}
        ListEmptyComponent={<Text style={styles.muted}>{t('product.empty')}</Text>}
        renderItem={({ item }) => {
          const title = localize(item.title, locale);
          return (
            <Link href={{ pathname: '/product/[id]', params: { id: item.id } }} asChild>
              <Pressable accessibilityRole="link" style={[styles.card, { flex: 1 }]}>
                <Art seed={item.id} src={item.images[0]} style={{ height: 140 }} />
                <View style={{ padding: 10, gap: 4 }}>
                  <Text style={[styles.body, { fontWeight: '600' }]} numberOfLines={2}>
                    {title}
                  </Text>
                  <Text style={styles.muted} numberOfLines={1}>
                    {item.cooperative.name}
                  </Text>
                  <Text style={styles.price}>{price(item.priceMad)}</Text>
                </View>
              </Pressable>
            </Link>
          );
        }}
      />
    </Screen>
  );
}

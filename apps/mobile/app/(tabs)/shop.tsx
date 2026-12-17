import { PRODUCT_CATEGORIES, type ProductDto, localize } from '@lbeldi/shared';
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { api } from '@/api';
import { useStore } from '@/store';
import { colors } from '@/theme';
import { Art, Screen, styles } from '@/ui';

export default function Shop() {
  const { t, locale, price } = useStore();
  const [category, setCategory] = useState<string | undefined>();
  const [q, setQ] = useState('');
  const [products, setProducts] = useState<ProductDto[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      api.products({ category, q: q.trim() || undefined }).then((r) => setProducts(r.items)).catch(() => setProducts([]));
    }, 250);
    return () => clearTimeout(timer);
  }, [category, q]);

  return (
    <Screen>
      <View style={{ padding: 16, paddingBottom: 0 }}>
        <TextInput style={styles.input} placeholder={t('common.search')} value={q} onChangeText={setQ} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 12 }}>
          {[undefined, ...PRODUCT_CATEGORIES].map((c) => (
            <Pressable
              key={c ?? 'all'}
              onPress={() => setCategory(c)}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 7,
                borderRadius: 999,
                backgroundColor: category === c ? colors.clay : colors.white,
              }}
            >
              <Text style={{ color: category === c ? colors.white : colors.ink }}>{c ? t(`categories.${c}`) : t('common.all')}</Text>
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
              <Pressable style={[styles.card, { flex: 1 }]}>
                <Art seed={item.id} label={title} style={{ height: 130 }} />
                <View style={{ padding: 10, gap: 4 }}>
                  <Text style={[styles.body, { fontWeight: '600' }]} numberOfLines={2}>{title}</Text>
                  <Text style={styles.muted} numberOfLines={1}>{item.cooperative.name}</Text>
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

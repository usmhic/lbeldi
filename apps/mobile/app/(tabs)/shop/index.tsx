import { PRODUCT_CATEGORIES, localize } from '@lbeldi/shared';
import { Stack } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { api } from '@/api';
import { Art } from '@/parts/art';
import { useStore } from '@/state/store';
import { useLoad } from '@/state/use-load';
import { CardLink, CardList, Chips, LoadFailed, Message, Refresh, useUi } from '@/ui';

const CATEGORIES = [undefined, ...PRODUCT_CATEGORIES];

export default function Shop() {
  const { t, locale, price } = useStore();
  const { colors, styles } = useUi();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>();
  const [text, setText] = useState('');
  const [query, setQuery] = useState('');

  // Search while typing, once the fingers pause.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 250);
    return () => clearTimeout(timer);
  }, [text]);

  const load = useCallback(
    () => api.products({ category, q: query || undefined }).then((r) => r.items),
    [category, query],
  );
  const { data, failed, refreshing, refresh, reload } = useLoad(load);

  return (
    <>
      <Stack.SearchBar
        placeholder={t('common.search')}
        cancelButtonText={t('common.cancel')}
        hideWhenScrolling={false}
        autoCapitalize="none"
        tintColor={colors.madder}
        textColor={colors.ink}
        hintTextColor={colors.muted}
        headerIconColor={colors.madder}
        onChangeText={(e) => setText(e.nativeEvent.text)}
        onCancelButtonPress={() => setText('')}
        onClose={() => setText('')}
      />
      {failed && !data ? (
        <LoadFailed onRetry={reload} />
      ) : (
        <CardList
          size="small"
          keyboardDismissMode="on-drag"
          data={data ?? []}
          refreshControl={<Refresh refreshing={refreshing} onRefresh={refresh} />}
          ListHeaderComponent={
            <Chips
              options={CATEGORIES}
              value={category}
              label={(c) => (c ? t(`categories.${c}`) : t('common.all'))}
              onChange={setCategory}
            />
          }
          ListEmptyComponent={
            data ? (
              <Message icon="info" title={t('product.empty')} />
            ) : (
              <ActivityIndicator size="large" color={colors.madder} style={{ padding: 32 }} />
            )
          }
          renderItem={(item) => (
            <CardLink href={{ pathname: '/product/[id]', params: { id: item.id } }}>
              <Art seed={item.id} src={item.images[0]} style={{ aspectRatio: 1 }} />
              <View style={{ padding: 12, gap: 4 }}>
                <Text style={[styles.body, { fontWeight: '600' }]} numberOfLines={2}>
                  {localize(item.title, locale)}
                </Text>
                <Text style={styles.muted} numberOfLines={1}>
                  {item.cooperative.name}
                </Text>
                <Text style={styles.price}>{price(item.priceMad)}</Text>
              </View>
            </CardLink>
          )}
        />
      )}
    </>
  );
}

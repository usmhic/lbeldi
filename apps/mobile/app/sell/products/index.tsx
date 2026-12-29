import { localize } from '@lbeldi/shared';
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { coopApi } from '@/api';
import { Art } from '@/parts/art';
import { useStore } from '@/state/store';
import { useMine } from '@/state/use-load';
import { CardList, Icon, LoadFailed, Loading, Message, Refresh, Touch, useUi } from '@/ui';

const newProduct = () => router.push('/edit/product/new');

export default function SellProducts() {
  const { t, locale, charged } = useStore();
  const { colors, styles } = useUi();
  const { data, failed, refreshing, refresh, reload } = useMine(coopApi.products);

  if (!data) return failed ? <LoadFailed onRetry={reload} /> : <Loading />;
  return (
    <CardList
      data={data}
      refreshControl={<Refresh refreshing={refreshing} onRefresh={refresh} />}
      ListEmptyComponent={
        <Message
          icon="photo"
          title={t('dashboard.noProducts')}
          action={{ title: t('dashboard.newProduct'), onPress: newProduct }}
        />
      }
      renderItem={(product) => (
        <Touch
          onPress={() =>
            router.push({ pathname: '/edit/product/[id]', params: { id: product.id } })
          }
          style={[styles.card, styles.row, { padding: 12, gap: 14 }]}
        >
          <Art
            seed={product.id}
            src={product.images[0]}
            style={{ width: 72, height: 72, borderRadius: 12 }}
          />
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={styles.h3}>{localize(product.title, locale)}</Text>
            <Text style={styles.muted}>
              {[
                charged(product.priceMad).trim(),
                t('dashboard.stockLeft', { count: product.stock }),
              ].join(' · ')}
            </Text>
            <Text
              style={[
                styles.muted,
                {
                  color: product.hidden
                    ? colors.danger
                    : product.status === 'ACTIVE'
                      ? colors.olive
                      : colors.muted,
                },
              ]}
            >
              {product.hidden
                ? t('dashboard.hiddenNotice', { reason: product.hiddenReason ?? '' })
                : t(`productStatus.${product.status}`)}
            </Text>
          </View>
          <Icon name="next" size={16} color={colors.muted} />
        </Touch>
      )}
    />
  );
}

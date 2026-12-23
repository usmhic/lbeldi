import { type CooperativeSummaryDto, localize } from '@lbeldi/shared';
import { Link } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { api } from '@/api';
import { useStore } from '@/store';
import { colors } from '@/theme';
import { Art, Screen, VerifiedBadge, styles } from '@/ui';

export default function Discover() {
  const { t, locale } = useStore();
  const [coops, setCoops] = useState<CooperativeSummaryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(() => {
    setLoading(true);
    api
      .cooperatives()
      .then((r) => setCoops(r.items))
      .catch(() => setCoops([]))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  return (
    <Screen>
      <FlatList
        contentContainerStyle={{ padding: 16 }}
        data={coops}
        keyExtractor={(c) => c.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        ListHeaderComponent={
          <View style={{ marginBottom: 16, gap: 6 }}>
            <Text
              style={{
                color: colors.madder,
                fontSize: 12,
                fontWeight: '600',
                letterSpacing: 0.6,
                textTransform: 'uppercase',
                textAlign: 'left',
              }}
            >
              {t('home.heroEyebrow')}
            </Text>
            <Text style={styles.h1}>{t('home.heroTitle')}</Text>
            <Text style={styles.muted}>{t('common.tagline')}</Text>
          </View>
        }
        ListEmptyComponent={
          loading ? undefined : <Text style={styles.muted}>{t('coop.empty')}</Text>
        }
        renderItem={({ item }) => (
          <Link href={{ pathname: '/cooperative/[slug]', params: { slug: item.slug } }} asChild>
            <Pressable accessibilityRole="link" style={styles.card}>
              <Art seed={item.slug} src={item.coverUrl} style={{ height: 150 }} />
              <View style={{ padding: 14, gap: 6 }}>
                <Text style={styles.h2}>{item.name}</Text>
                <VerifiedBadge status={item.status} />
                <Text style={styles.body}>{localize(item.tagline, locale)}</Text>
                <Text style={styles.muted}>
                  {t(`regions.${item.region}`)}
                  {item.memberCount ? ` · ${t('common.members', { count: item.memberCount })}` : ''}
                  {item.womenLed ? ` · ${t('common.womenLed')}` : ''}
                </Text>
              </View>
            </Pressable>
          </Link>
        )}
      />
    </Screen>
  );
}

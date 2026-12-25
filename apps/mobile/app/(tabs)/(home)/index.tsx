import { localize } from '@lbeldi/shared';
import { FlatList, Text, View } from 'react-native';
import { api } from '@/api';
import { useStore } from '@/store';
import { Art, CardLink, LoadFailed, Loading, Message, Refresh, VerifiedBadge } from '@/ui';
import { useUi } from '@/ui-theme';
import { useLoad } from '@/use-load';

const loadCooperatives = () => api.cooperatives().then((r) => r.items);

export default function Home() {
  const { t, locale } = useStore();
  const { styles } = useUi();
  const { data, failed, refreshing, refresh, reload } = useLoad(loadCooperatives);

  if (!data) return failed ? <LoadFailed onRetry={reload} /> : <Loading />;
  return (
    <FlatList
      style={styles.screen}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ padding: 16, gap: 18, flexGrow: 1 }}
      data={data}
      keyExtractor={(c) => c.id}
      refreshControl={<Refresh refreshing={refreshing} onRefresh={refresh} />}
      ListHeaderComponent={
        <Text style={[styles.body, { fontSize: 18, lineHeight: 26 }]}>{t('home.heroTitle')}</Text>
      }
      ListEmptyComponent={<Message icon="info" title={t('coop.empty')} />}
      renderItem={({ item }) => (
        <CardLink href={{ pathname: '/cooperative/[slug]', params: { slug: item.slug } }}>
          <Art seed={item.slug} src={item.coverUrl} style={{ height: 190 }} />
          <View style={{ padding: 16, gap: 8 }}>
            <Text style={styles.h2}>{item.name}</Text>
            <Text style={styles.body}>{localize(item.tagline, locale)}</Text>
            <Text style={styles.muted}>
              {t(`regions.${item.region}`)}
              {item.memberCount ? ` · ${t('common.members', { count: item.memberCount })}` : ''}
              {item.womenLed ? ` · ${t('common.womenLed')}` : ''}
            </Text>
            <VerifiedBadge status={item.status} />
          </View>
        </CardLink>
      )}
    />
  );
}

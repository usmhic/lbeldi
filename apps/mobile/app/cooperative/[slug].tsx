import { type CooperativeDto, localize } from '@lbeldi/shared';
import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { api } from '@/api';
import { useStore } from '@/store';
import { colors } from '@/theme';
import { Art, Icon, Loading, Screen, Section, VerifiedBadge, styles } from '@/ui';

/** The cooperative's story, chapter by chapter, followed by what they make. */
export default function CooperativeScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { t, locale, price } = useStore();
  const [coop, setCoop] = useState<CooperativeDto | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api
      .cooperative(slug)
      .then(setCoop)
      .catch(() => setError(true));
  }, [slug]);

  if (error)
    return (
      <Screen>
        <Text style={[styles.muted, { padding: 24 }]}>{t('common.error')}</Text>
      </Screen>
    );
  if (!coop) return <Loading />;

  return (
    <Screen>
      <Stack.Screen options={{ title: coop.name }} />
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <Art seed={coop.slug} src={coop.coverUrl} style={{ height: 180 }} />
        <View style={{ padding: 16, gap: 8 }}>
          <Text style={styles.h1}>{coop.name}</Text>
          <VerifiedBadge status={coop.status} />
          <Text style={[styles.body, { fontSize: 17 }]}>{localize(coop.tagline, locale)}</Text>
          <Text style={styles.muted}>
            {t(`regions.${coop.region}`)}
            {coop.city ? `, ${coop.city}` : ''}
            {coop.foundedYear ? ` · ${t('common.founded', { year: coop.foundedYear })}` : ''}
            {coop.memberCount ? ` · ${t('common.members', { count: coop.memberCount })}` : ''}
          </Text>
          {localize(coop.story, locale) ? (
            <View style={{ marginTop: 12, gap: 6 }}>
              <Text style={styles.h2}>{t('coop.ourStory')}</Text>
              <Text style={styles.body}>{localize(coop.story, locale)}</Text>
            </View>
          ) : null}
          {coop.status === 'VERIFIED' && (
            <Section
              style={{
                marginTop: 12,
                backgroundColor: colors.majorelleSoft,
                borderColor: colors.majorelleSoft,
              }}
            >
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                <Icon name="shield-checkmark" size={18} color={colors.majorelle} />
                <Text style={[styles.h2, { fontSize: 16, color: colors.majorelle }]}>
                  {t('coop.verifiedTitle')}
                </Text>
              </View>
              {(['check1', 'check2', 'check3'] as const).map((k) => (
                <View key={k} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  <Icon name="checkmark" size={16} color={colors.olive} />
                  <Text style={[styles.body, { flex: 1 }]}>{t(`coop.${k}`)}</Text>
                </View>
              ))}
            </Section>
          )}
          {coop.storySections.map((s, i) => (
            <View key={s.id} style={{ marginTop: 18, gap: 6 }}>
              <Art
                seed={`${coop.slug}-${i}`}
                src={s.imageUrl}
                style={{ height: 160, borderRadius: 16 }}
              />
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
                {t('coop.chapter', { n: i + 1 })}
              </Text>
              <Text style={styles.h2}>{localize(s.title, locale)}</Text>
              <Text style={styles.body}>{localize(s.body, locale)}</Text>
            </View>
          ))}
          {coop.certifications.length > 0 && (
            <Text style={[styles.muted, { marginTop: 12 }]}>
              {t('coop.certifications')}: {coop.certifications.join(', ')}
            </Text>
          )}
          <Text style={[styles.h2, { marginTop: 20 }]}>
            {t('coop.productsBy', { name: coop.name })}
          </Text>
          {(coop.products ?? []).map((p) => (
            <Link key={p.id} href={{ pathname: '/product/[id]', params: { id: p.id } }} asChild>
              <Pressable
                accessibilityRole="link"
                style={[
                  styles.card,
                  { flexDirection: 'row', alignItems: 'center', marginBottom: 0 },
                ]}
              >
                <Art seed={p.id} src={p.images[0]} style={{ width: 90, height: 90 }} />
                <View style={{ flex: 1, padding: 12, gap: 4 }}>
                  <Text style={[styles.body, { fontWeight: '600' }]} numberOfLines={2}>
                    {localize(p.title, locale)}
                  </Text>
                  <Text style={styles.price}>{price(p.priceMad)}</Text>
                </View>
                <View style={{ paddingHorizontal: 12 }}>
                  <Icon name="chevron-forward" size={18} color={colors.muted} />
                </View>
              </Pressable>
            </Link>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

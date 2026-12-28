import { localize } from '@lbeldi/shared';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { api } from '@/api';
import { Art } from '@/parts/art';
import { VerifiedBadge } from '@/parts/verified-badge';
import { useStore } from '@/state/store';
import { useLoad } from '@/state/use-load';
import {
  CardLink,
  Column,
  Icon,
  LoadFailed,
  Loading,
  Section,
  Strip,
  useLayout,
  useUi,
} from '@/ui';

/** The cooperative's story, chapter by chapter, followed by what they make. */
export default function CooperativeScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { t, locale, price } = useStore();
  const { colors, styles } = useUi();
  const { pictureHeight } = useLayout();
  const { data: coop, failed, reload } = useLoad(useCallback(() => api.cooperative(slug), [slug]));

  if (!coop) return failed ? <LoadFailed onRetry={reload} /> : <Loading />;
  const story = localize(coop.story, locale);
  const products = coop.products ?? [];

  return (
    <ScrollView
      style={styles.screen}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <Stack.Screen options={{ title: coop.name }} />
      <Art seed={coop.slug} src={coop.coverUrl} style={{ height: pictureHeight(260) }} />
      <Column>
        <View style={{ gap: 28 }}>
          <View style={{ gap: 10 }}>
            <Text accessibilityRole="header" style={styles.h1}>
              {coop.name}
            </Text>
            <Text style={[styles.body, { fontSize: 18, lineHeight: 26 }]}>
              {localize(coop.tagline, locale)}
            </Text>
            <Text style={styles.muted}>
              {t(`regions.${coop.region}`)}
              {coop.city ? `, ${coop.city}` : ''}
              {coop.foundedYear ? ` · ${t('common.founded', { year: coop.foundedYear })}` : ''}
              {coop.memberCount ? ` · ${t('common.members', { count: coop.memberCount })}` : ''}
            </Text>
            <VerifiedBadge status={coop.status} />
          </View>

          {products.length > 0 && (
            <View style={{ gap: 12 }}>
              <Text accessibilityRole="header" style={styles.h2}>
                {t('coop.productsBy', { name: coop.name })}
              </Text>
              <Strip>
                {products.map((p) => (
                  <CardLink
                    key={p.id}
                    href={{ pathname: '/product/[id]', params: { id: p.id } }}
                    style={{ width: 168 }}
                  >
                    <Art seed={p.id} src={p.images[0]} style={{ height: 150 }} />
                    <View style={{ padding: 12, gap: 4 }}>
                      <Text style={[styles.body, { fontWeight: '600' }]} numberOfLines={2}>
                        {localize(p.title, locale)}
                      </Text>
                      <Text style={styles.price}>{price(p.priceMad)}</Text>
                    </View>
                  </CardLink>
                ))}
              </Strip>
            </View>
          )}

          {story ? (
            <View style={{ gap: 8 }}>
              <Text accessibilityRole="header" style={styles.h2}>
                {t('coop.ourStory')}
              </Text>
              <Text style={styles.body}>{story}</Text>
            </View>
          ) : null}

          {coop.storySections.map((s, i) => (
            <View key={s.id} style={{ gap: 8 }}>
              <Art
                seed={`${coop.slug}-${i}`}
                src={s.imageUrl}
                style={{ height: 200, borderRadius: 18, marginBottom: 6 }}
              />
              <Text style={styles.eyebrow}>{t('coop.chapter', { n: i + 1 })}</Text>
              <Text accessibilityRole="header" style={styles.h2}>
                {localize(s.title, locale)}
              </Text>
              <Text style={styles.body}>{localize(s.body, locale)}</Text>
            </View>
          ))}

          {coop.status === 'VERIFIED' && (
            <Section
              style={{ backgroundColor: colors.majorelleSoft, borderColor: colors.majorelleSoft }}
            >
              <View style={[styles.row, { gap: 8 }]}>
                <Icon name="verified" size={20} color={colors.majorelle} />
                <Text style={[styles.h3, { flex: 1, color: colors.majorelle }]}>
                  {t('coop.verifiedTitle')}
                </Text>
              </View>
              {(['check1', 'check2', 'check3'] as const).map((k) => (
                <View key={k} style={[styles.row, { gap: 8 }]}>
                  <Icon name="check" size={16} color={colors.olive} />
                  <Text style={[styles.body, { flex: 1 }]}>{t(`coop.${k}`)}</Text>
                </View>
              ))}
              {coop.certifications.length > 0 && (
                <Text style={styles.muted}>
                  {t('coop.certifications')}: {coop.certifications.join(', ')}
                </Text>
              )}
            </Section>
          )}
        </View>
      </Column>
    </ScrollView>
  );
}

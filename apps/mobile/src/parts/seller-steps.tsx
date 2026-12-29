import { SELLER_STEPS, type SellerStep } from '@lbeldi/shared';
import { type Href, router } from 'expo-router';
import { Text, View } from 'react-native';
import { useStore } from '@/state/store';
import { Icon, Section, Touch, useUi } from '@/ui';

const STEPS: Record<SellerStep, { title: string; hint: string; href?: Href }> = {
  profile: { title: 'stepProfile', hint: 'stepProfileHint', href: '/edit/profile' },
  story: { title: 'stepStory', hint: 'stepStoryHint', href: '/edit/story' },
  product: { title: 'stepProduct', hint: 'stepProductHint', href: '/edit/product/new' },
  verified: { title: 'stepVerified', hint: 'stepVerifiedHint' },
};

/** Leads a new cooperative to its first order, after which it knows the way. */
export function SellerSteps({ done }: { done: Record<SellerStep, boolean> }) {
  const { t } = useStore();
  const { colors, styles } = useUi();
  return (
    <Section title={t('dashboard.startTitle')}>
      <Text style={styles.muted}>
        {t('dashboard.stepsDone', {
          done: SELLER_STEPS.filter((step) => done[step]).length,
          total: SELLER_STEPS.length,
        })}
      </Text>
      {SELLER_STEPS.map((step) => {
        const { title, hint, href } = STEPS[step];
        const open = !done[step] && href;
        return (
          <Touch
            key={step}
            accessibilityRole={open ? 'button' : 'text'}
            accessibilityState={{ checked: done[step] }}
            onPress={open ? () => router.push(open) : undefined}
            style={[styles.row, { gap: 14, minHeight: 52 }]}
          >
            <View
              style={[
                styles.center,
                { width: 30, height: 30, borderRadius: 15 },
                done[step]
                  ? { backgroundColor: colors.olive }
                  : { borderWidth: 2, borderColor: colors.line },
              ]}
            >
              {done[step] && <Icon name="check" size={16} color={colors.surface} />}
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[styles.h3, done[step] && { color: colors.muted }]}>
                {t(`dashboard.${title}`)}
              </Text>
              {!done[step] && <Text style={styles.muted}>{t(`dashboard.${hint}`)}</Text>}
            </View>
            {open && <Icon name="next" size={16} color={colors.muted} />}
          </Touch>
        );
      })}
    </Section>
  );
}

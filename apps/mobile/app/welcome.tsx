import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LanguageSegments } from '@/parts/language-segments';
import { useStore } from '@/state/store';
import { Button, ChoiceCard, Logo, Page, useUi } from '@/ui';

/** The first screen of the app: a language, and one question. */
export default function Welcome() {
  const { t, locale, setLocale, setMode } = useStore();
  const { styles } = useUi();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: top, paddingBottom: bottom }]}>
      <Page contentInsetAdjustmentBehavior="never">
        <LanguageSegments value={locale} onChange={setLocale} />
        <View style={{ flexGrow: 1, justifyContent: 'center', gap: 16, paddingVertical: 24 }}>
          <Logo height={52} />
          <View style={{ gap: 6, marginBottom: 8 }}>
            <Text accessibilityRole="header" style={styles.h1}>
              {t('welcome.title')}
            </Text>
            <Text style={styles.body}>{t('welcome.question')}</Text>
          </View>
          <ChoiceCard
            icon="bag"
            title={t('welcome.buy')}
            hint={t('welcome.buyHint')}
            onPress={() => setMode('buy')}
          />
          <ChoiceCard
            icon="shop"
            title={t('welcome.sell')}
            hint={t('welcome.sellHint')}
            onPress={() => router.push('/login?as=cooperative')}
          />
          <Text style={[styles.muted, { textAlign: 'center' }]}>{t('welcome.change')}</Text>
        </View>
        <Button
          variant="quiet"
          title={t('welcome.haveAccount')}
          onPress={() => router.push('/login')}
        />
      </Page>
    </View>
  );
}

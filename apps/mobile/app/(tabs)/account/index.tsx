import { CURRENCIES, LOCALES, LOCALE_LABELS } from '@lbeldi/shared';
import { FieldGroup, Host, ListItem, RNHostView } from '@expo/ui';
import { router } from 'expo-router';
import type { ReactElement } from 'react';
import { Alert } from 'react-native';
import { useStore } from '@/state/store';
import {
  choiceSection,
  Icon,
  type IconName,
  pageModifiers,
  sectionModifiers,
  useLayout,
  useUi,
} from '@/ui';

/** Compose needs React Native views wrapped; the SwiftUI list item does it by itself. */
function Embedded({ children }: { children: ReactElement }) {
  if (process.env.EXPO_OS !== 'android') return children;
  return <RNHostView matchContents>{children}</RNHostView>;
}

/** The phone's own settings list: a SwiftUI form on iOS, Material 3 on Android. */
export default function Account() {
  const { t, user, signOut, locale, setLocale, currency, setCurrency } = useStore();
  const { colors, isDark } = useUi();
  const { page } = useLayout();

  // Left alone, the boxes come out grey on the iPhone and pink on Android.
  const section = sectionModifiers(colors);
  const surface = { containerColor: colors.surface };

  const row = (title: string, icon: IconName, onPress: () => void, note?: string) => (
    <ListItem
      key={title}
      onPress={onPress}
      colors={surface}
      supportingText={note}
      leading={
        <Embedded>
          <Icon name={icon} size={22} color={colors.madder} />
        </Embedded>
      }
      trailing={
        <Embedded>
          <Icon name="next" size={16} color={colors.muted} />
        </Embedded>
      }
    >
      {title}
    </ListItem>
  );

  const confirmSignOut = () =>
    Alert.alert(t('nav.logout'), user?.email, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('nav.logout'), style: 'destructive', onPress: () => void signOut() },
    ]);

  return (
    <Host
      style={{ flex: 1, width: '100%', maxWidth: page.maxWidth, alignSelf: 'center' }}
      colorScheme={isDark ? 'dark' : 'light'}
      seedColor={isDark ? colors.madder : colors.madderFill}
    >
      <FieldGroup
        style={process.env.EXPO_OS === 'android' ? { backgroundColor: colors.wool } : undefined}
        modifiers={pageModifiers(colors)}
      >
        {user ? (
          <FieldGroup.Section title={user.name} titleUppercase={false} modifiers={section}>
            {row(t('nav.orders'), 'orders', () => router.push('/orders'))}
            {user.role === 'COOP_OWNER'
              ? row(
                  t('dashboard.orders'),
                  'bag',
                  () => router.push('/shop-orders'),
                  t('nav.dashboard'),
                )
              : null}
          </FieldGroup.Section>
        ) : (
          <FieldGroup.Section modifiers={section}>
            {row(t('nav.login'), 'person', () => router.push('/login'))}
          </FieldGroup.Section>
        )}
        {choiceSection(
          {
            title: t('common.language'),
            value: locale,
            options: LOCALES.map((value) => ({ value, label: LOCALE_LABELS[value] })),
            onChange: setLocale,
          },
          colors,
        )}
        {choiceSection(
          {
            title: t('common.currency'),
            value: currency,
            options: CURRENCIES.map((value) => ({ value, label: value })),
            onChange: setCurrency,
          },
          colors,
        )}
        {user ? (
          <FieldGroup.Section modifiers={section}>
            <ListItem onPress={confirmSignOut} colors={surface} supportingText={user.email}>
              {t('nav.logout')}
            </ListItem>
          </FieldGroup.Section>
        ) : null}
      </FieldGroup>
    </Host>
  );
}

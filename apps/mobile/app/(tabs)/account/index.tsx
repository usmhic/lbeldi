import { CURRENCIES, LOCALES, LOCALE_LABELS } from '@lbeldi/shared';
import { FieldGroup, Host, ListItem, Picker, RNHostView } from '@expo/ui';
import { router } from 'expo-router';
import type { ReactElement } from 'react';
import { Alert } from 'react-native';
import { Icon, type IconName } from '@/icon';
import { useStore } from '@/store';
import { useUi } from '@/ui-theme';

/** Compose needs React Native views wrapped; the SwiftUI list item does it by itself. */
function Embedded({ children }: { children: ReactElement }) {
  if (process.env.EXPO_OS !== 'android') return children;
  return <RNHostView matchContents>{children}</RNHostView>;
}

/** The phone's own settings list: a SwiftUI form on iOS, Material 3 on Android. */
export default function Account() {
  const { t, user, signOut, locale, setLocale, currency, setCurrency } = useStore();
  const { colors, isDark } = useUi();

  const row = (title: string, icon: IconName, onPress: () => void, note?: string) => (
    <ListItem
      key={title}
      onPress={onPress}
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
      style={{ flex: 1 }}
      colorScheme={isDark ? 'dark' : 'light'}
      seedColor={isDark ? colors.madder : colors.madderFill}
    >
      <FieldGroup>
        {user ? (
          <FieldGroup.Section title={user.name} titleUppercase={false}>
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
          <FieldGroup.Section>
            {row(t('nav.login'), 'person', () => router.push('/login'))}
          </FieldGroup.Section>
        )}
        <FieldGroup.Section title={t('common.language')} titleUppercase={false}>
          <Picker
            selectedValue={locale}
            onValueChange={setLocale}
            accessibilityLabel={t('common.language')}
          >
            {LOCALES.map((l) => (
              <Picker.Item key={l} value={l} label={LOCALE_LABELS[l]} />
            ))}
          </Picker>
        </FieldGroup.Section>
        <FieldGroup.Section title={t('common.currency')} titleUppercase={false}>
          <Picker
            selectedValue={currency}
            onValueChange={setCurrency}
            accessibilityLabel={t('common.currency')}
          >
            {CURRENCIES.map((c) => (
              <Picker.Item key={c} value={c} label={c} />
            ))}
          </Picker>
        </FieldGroup.Section>
        {user ? (
          <FieldGroup.Section>
            <ListItem onPress={confirmSignOut} supportingText={user.email}>
              {t('nav.logout')}
            </ListItem>
          </FieldGroup.Section>
        ) : null}
      </FieldGroup>
    </Host>
  );
}

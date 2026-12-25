import { errorMessageKey } from '@lbeldi/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text } from 'react-native';
import { api } from '@/api';
import { useStore } from '@/store';
import { colors } from '@/theme';
import { Button, Field, Notice, Screen, Section, styles } from '@/ui';

export default function Login() {
  const { t, signIn, locale } = useStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const result =
        mode === 'login'
          ? await api.login(email.trim(), password)
          : await api.register({ email: email.trim(), password, name, locale });
      await signIn(result.token, result.user);
      router.back();
    } catch (e) {
      setError(
        t(
          errorMessageKey(
            e,
            mode === 'login' ? { 401: 'auth.invalid' } : { 409: 'errors.emailTaken' },
          ),
        ),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ padding: 20, gap: 16 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.h1}>
            {t(mode === 'login' ? 'auth.loginTitle' : 'auth.registerTitle')}
          </Text>
          {error && <Notice tone="danger" icon="alert-circle-outline" text={error} />}
          <Section>
            {mode === 'register' && (
              <Field
                label={t('auth.name')}
                value={name}
                onChangeText={setName}
                autoComplete="name"
                textContentType="name"
                returnKeyType="next"
              />
            )}
            <Field
              label={t('auth.email')}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
            />
            <Field
              label={t('auth.password')}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              textContentType={mode === 'login' ? 'password' : 'newPassword'}
              returnKeyType="go"
              onSubmitEditing={() => email && password && void submit()}
            />
            <Button
              title={t('auth.submit')}
              busy={busy}
              disabled={!email || !password}
              onPress={submit}
            />
          </Section>
          <Pressable
            accessibilityRole="button"
            onPress={() => setMode(mode === 'login' ? 'register' : 'login')}
            style={{ padding: 12 }}
          >
            <Text style={{ color: colors.madder, textAlign: 'center', fontWeight: '600' }}>
              {t(mode === 'login' ? 'auth.noAccount' : 'auth.haveAccount')}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

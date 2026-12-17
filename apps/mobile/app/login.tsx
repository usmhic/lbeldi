import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput } from 'react-native';
import { ApiError, api } from '@/api';
import { useStore } from '@/store';
import { colors } from '@/theme';
import { Button, Screen, styles } from '@/ui';

export default function Login() {
  const { t, signIn } = useStore();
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
      const result = mode === 'login' ? await api.login(email.trim(), password) : await api.register({ email: email.trim(), password, name });
      await signIn(result.token, result.user);
      router.back();
    } catch (e) {
      setError(e instanceof ApiError && e.status === 401 ? t('auth.invalid') : e instanceof Error ? e.message : t('common.error'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 6 }} keyboardShouldPersistTaps="handled">
        <Text style={[styles.h1, { marginBottom: 12 }]}>{t(mode === 'login' ? 'auth.loginTitle' : 'auth.registerTitle')}</Text>
        {error && <Text style={{ color: colors.danger, marginBottom: 8 }}>{error}</Text>}
        {mode === 'register' && <TextInput style={styles.input} placeholder={t('auth.name')} value={name} onChangeText={setName} />}
        <TextInput style={styles.input} placeholder={t('auth.email')} autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <TextInput style={styles.input} placeholder={t('auth.password')} secureTextEntry value={password} onChangeText={setPassword} />
        <Button title={t('auth.submit')} disabled={busy || !email || !password} onPress={submit} />
        <Pressable onPress={() => setMode(mode === 'login' ? 'register' : 'login')} style={{ padding: 12 }}>
          <Text style={{ color: colors.majorelle, textAlign: 'center' }}>{t(mode === 'login' ? 'auth.noAccount' : 'auth.haveAccount')}</Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

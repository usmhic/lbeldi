import { errorMessageKey } from '@lbeldi/shared';
import { router } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import { type TextInput } from 'react-native';
import { api } from '@/api';
import { haptics } from '@/device/haptics';
import { useStore } from '@/state/store';
import { Button, Field, FormPage, Logo, Notice, Page, Segments } from '@/ui';

type Mode = 'login' | 'register';

export default function Login() {
  const { t, signIn, locale } = useStore();
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const emailField = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordField = useRef<ComponentRef<typeof TextInput>>(null);
  const complete = Boolean(email && password && (mode === 'login' || name.trim()));

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const result =
        mode === 'login'
          ? await api.login(email.trim(), password)
          : await api.register({ email: email.trim(), password, name, locale });
      await signIn(result.token, result.user);
      haptics.success();
      router.back();
    } catch (e) {
      haptics.error();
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
    <FormPage>
      <Page keyboardShouldPersistTaps="handled">
        <Logo height={44} />
        <Segments
          options={[
            { value: 'login', label: t('nav.login') },
            { value: 'register', label: t('nav.register') },
          ]}
          value={mode}
          onChange={(next) => {
            setMode(next);
            setError(null);
          }}
        />
        {error && <Notice tone="danger" icon="alert" text={error} />}
        {mode === 'register' && (
          <Field
            label={t('auth.name')}
            value={name}
            onChangeText={setName}
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => emailField.current?.focus()}
          />
        )}
        <Field
          ref={emailField}
          label={t('auth.email')}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordField.current?.focus()}
        />
        <Field
          ref={passwordField}
          label={t('auth.password')}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          textContentType={mode === 'login' ? 'password' : 'newPassword'}
          returnKeyType="go"
          onSubmitEditing={() => complete && void submit()}
        />
        <Button title={t('auth.submit')} busy={busy} disabled={!complete} onPress={submit} />
      </Page>
    </FormPage>
  );
}

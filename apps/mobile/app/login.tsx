import type { Region } from '@lbeldi/shared';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import { Text, type TextInput } from 'react-native';
import { api } from '@/api';
import { CooperativeFields } from '@/parts/cooperative-fields';
import { useStore } from '@/state/store';
import { useAction } from '@/state/use-action';
import { Button, Field, FormPage, Logo, Notice, Page, Segments, useUi } from '@/ui';

/**
 * `as=cooperative` starts with a new account for a cooperative. `stay=1` comes back to where they
 * were, instead of opening the pages that go with the account.
 */
export default function Login() {
  const params = useLocalSearchParams<{ as?: string; stay?: string }>();
  const { t, signIn, locale, home } = useStore();
  const { styles } = useUi();
  const { busy, error, run } = useAction();
  const [step, setStep] = useState<'login' | 'register'>(params.as ? 'register' : 'login');
  const [accountType, setAccountType] = useState<'buyer' | 'cooperative'>(
    params.as === 'cooperative' ? 'cooperative' : 'buyer',
  );
  const [name, setName] = useState('');
  const [cooperativeName, setCooperativeName] = useState('');
  const [region, setRegion] = useState<Region>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const emailField = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordField = useRef<ComponentRef<typeof TextInput>>(null);

  const isNew = step === 'register';
  const selling = isNew && accountType === 'cooperative';
  const complete =
    Boolean(email && password) &&
    (!isNew || (Boolean(name.trim()) && password.length >= 8)) &&
    (!selling || (cooperativeName.trim().length >= 2 && Boolean(region)));

  const submit = () =>
    run(
      async () => {
        const account = { email: email.trim(), password };
        const { token, user } = isNew
          ? await api.register({
              ...account,
              name: name.trim(),
              locale,
              accountType,
              ...(selling && { cooperativeName: cooperativeName.trim(), region }),
            })
          : await api.login(account.email, password);
        const next = await signIn(token, user, { stay: Boolean(params.stay) });
        // Another kind of account has other pages, so there is nothing to go back to.
        if (next === home) router.back();
        else router.dismissTo('/');
      },
      isNew ? { 409: 'errors.emailTaken' } : { 401: 'auth.invalid', 403: 'auth.suspended' },
    );

  return (
    <FormPage>
      <Stack.Screen options={{ title: t(isNew ? 'nav.register' : 'nav.login') }} />
      <Page keyboardShouldPersistTaps="handled">
        <Logo height={44} />
        <Segments
          options={[
            { value: 'login', label: t('nav.login') },
            { value: 'register', label: t('nav.register') },
          ]}
          value={step}
          onChange={setStep}
        />
        {error && <Notice tone="danger" icon="alert" text={error} />}
        {isNew && (
          <>
            <Segments
              options={[
                { value: 'buyer', label: t('auth.buyer') },
                { value: 'cooperative', label: t('auth.cooperative') },
              ]}
              value={accountType}
              onChange={setAccountType}
            />
            <Text style={styles.muted}>
              {t(selling ? 'auth.cooperativeHint' : 'auth.buyerHint')}
            </Text>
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
          </>
        )}
        {selling && (
          <CooperativeFields
            name={cooperativeName}
            onName={setCooperativeName}
            region={region}
            onRegion={setRegion}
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
          autoComplete={isNew ? 'new-password' : 'current-password'}
          textContentType={isNew ? 'newPassword' : 'password'}
          returnKeyType="go"
          onSubmitEditing={() => complete && void submit()}
        />
        {isNew && <Text style={styles.muted}>{t('auth.passwordHint')}</Text>}
        <Button
          title={t('auth.submit')}
          busy={busy}
          disabled={!complete}
          onPress={() => void submit()}
        />
      </Page>
    </FormPage>
  );
}

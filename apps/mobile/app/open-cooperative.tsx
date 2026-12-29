import type { Region } from '@lbeldi/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { api, coopApi } from '@/api';
import { CooperativeFields } from '@/parts/cooperative-fields';
import { useStore } from '@/state/store';
import { useAction } from '@/state/use-action';
import { Button, FormPage, Notice, Page, useUi } from '@/ui';

/** A buyer starts to sell, with the account they already have. */
export default function OpenCooperative() {
  const { t, token, signIn } = useStore();
  const { styles } = useUi();
  const { busy, error, run } = useAction();
  const [name, setName] = useState('');
  const [region, setRegion] = useState<Region>();

  const open = () =>
    run(async () => {
      if (!token || !region) return;
      await coopApi.open(token, { name: name.trim(), region });
      await signIn(token, await api.me(token));
      router.dismissTo('/');
    });

  return (
    <FormPage>
      <Page keyboardShouldPersistTaps="handled">
        <Text style={styles.body}>{t('sell.body')}</Text>
        {error && <Notice tone="danger" icon="alert" text={error} />}
        <CooperativeFields
          name={name}
          onName={setName}
          region={region}
          onRegion={setRegion}
          returnKeyType="done"
        />
        <Button
          title={t('sell.open')}
          busy={busy}
          disabled={name.trim().length < 2 || !region}
          onPress={() => void open()}
        />
        <Text style={styles.muted}>{t('sell.openHint')}</Text>
      </Page>
    </FormPage>
  );
}

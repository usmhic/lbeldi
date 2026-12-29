import type { CooperativeDto, UpdateCooperativeInput } from '@lbeldi/shared';
import { router } from 'expo-router';
import type { ReactElement, ReactNode } from 'react';
import { coopApi } from '@/api';
import { useStore } from '@/state/store';
import { useAction } from '@/state/use-action';
import { useMine } from '@/state/use-load';
import { BottomBar, Button, FormPage, LoadFailed, Loading, Notice, Page } from '@/ui';

/** Reads the cooperative before the form that changes it. */
export function WithCooperative({ form }: { form: (coop: CooperativeDto) => ReactElement }) {
  const { data, failed, reload } = useMine(coopApi.get);
  if (!data) return failed ? <LoadFailed onRetry={reload} /> : <Loading />;
  return form(data);
}

/** A page of the cooperative's own details: its fields, and one button that saves and goes back. */
export function CoopForm({
  changes,
  disabled,
  children,
}: {
  changes: () => UpdateCooperativeInput;
  disabled?: boolean;
  children: ReactNode;
}) {
  const { t, token } = useStore();
  const { busy, error, run } = useAction();
  const save = () =>
    run(async () => {
      if (token) await coopApi.update(token, changes());
      router.back();
    });
  return (
    <FormPage>
      <Page keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">
        {error && <Notice tone="danger" icon="alert" text={error} />}
        {children}
      </Page>
      <BottomBar>
        <Button
          style={{ flex: 1 }}
          title={t('common.save')}
          busy={busy}
          disabled={disabled}
          onPress={() => void save()}
        />
      </BottomBar>
    </FormPage>
  );
}

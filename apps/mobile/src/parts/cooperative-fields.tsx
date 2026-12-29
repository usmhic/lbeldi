import type { Region } from '@lbeldi/shared';
import type { TextInputProps } from 'react-native';
import { useStore } from '@/state/store';
import { Field } from '@/ui';
import { RegionChips } from './region-chips';

/** All it takes to open a cooperative: what it is called and where it is. */
export function CooperativeFields({
  name,
  onName,
  region,
  onRegion,
  ...input
}: {
  name: string;
  onName: (name: string) => void;
  region: Region | undefined;
  onRegion: (region: Region) => void;
} & TextInputProps) {
  const { t } = useStore();
  return (
    <>
      <Field
        label={t('auth.cooperativeName')}
        value={name}
        onChangeText={onName}
        autoCapitalize="words"
        maxLength={120}
        {...input}
      />
      <RegionChips value={region} onChange={onRegion} />
    </>
  );
}

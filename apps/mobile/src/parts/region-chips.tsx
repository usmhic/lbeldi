import { REGIONS, type Region } from '@lbeldi/shared';
import { useStore } from '@/state/store';
import { ChoiceChips } from './choice-chips';

export function RegionChips(props: {
  value: Region | undefined;
  onChange: (region: Region) => void;
}) {
  const { t } = useStore();
  return (
    <ChoiceChips
      title={t('auth.region')}
      options={REGIONS}
      label={(region) => t(`regions.${region}`)}
      {...props}
    />
  );
}

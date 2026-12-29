import type { CooperativeDto } from '@lbeldi/shared';
import { useStore } from '@/state/store';
import { Notice } from '@/ui';

/** Why the cooperative is not in the shop, if it is not. */
export function CoopNotice({ coop }: { coop: CooperativeDto }) {
  const { t } = useStore();
  if (coop.status === 'VERIFIED') return null;
  if (coop.status === 'PENDING') {
    return <Notice tone="warning" icon="clock" text={t('dashboard.pendingBanner')} />;
  }
  const text =
    coop.status === 'REJECTED' ? 'dashboard.rejectedBanner' : 'dashboard.suspendedBanner';
  return <Notice tone="danger" icon="alert" text={t(text, { note: coop.reviewNote ?? '' })} />;
}

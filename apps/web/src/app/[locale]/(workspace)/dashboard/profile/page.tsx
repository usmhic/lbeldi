'use client';

import { useTranslations } from 'next-intl';
import { useCooperative } from '@/components/dashboard/cooperative-context';
import { ProfileForm } from '@/components/dashboard/profile-form';
import { PageHeader } from '@/components/workspace/parts';

export default function ProfilePage() {
  const t = useTranslations('dashboard');
  const { coop, token, setCoop } = useCooperative();
  return (
    <>
      <PageHeader title={t('profile')} />
      <ProfileForm coop={coop} token={token} onSaved={setCoop} />
    </>
  );
}

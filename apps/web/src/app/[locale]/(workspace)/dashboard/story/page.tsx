'use client';

import { useTranslations } from 'next-intl';
import { useCooperative } from '@/components/dashboard/cooperative-context';
import { StoryForm } from '@/components/dashboard/story-form';
import { PageHeader } from '@/components/workspace/parts';

export default function StoryPage() {
  const t = useTranslations('dashboard');
  const { coop, token, setCoop } = useCooperative();
  return (
    <>
      <PageHeader title={t('story')} />
      <StoryForm coop={coop} token={token} onSaved={setCoop} />
    </>
  );
}

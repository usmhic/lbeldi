'use client';

import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { CooperativeContext } from '@/components/dashboard/cooperative-context';
import { FormError } from '@/components/field';
import { useSession } from '@/components/providers';
import { SignInPrompt } from '@/components/sign-in-prompt';
import { WorkspaceShell } from '@/components/workspace/shell';
import { coopApi } from '@/lib/api';
import { useResource } from '@/lib/use-resource';

/** The pages of a cooperative, which it can use before it is verified. */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  const t = useTranslations();
  const { user, ready } = useSession();
  if (!ready) return <p className="p-6">{t('common.loading')}</p>;
  if (user?.role !== 'COOP_OWNER') return <SignInPrompt title={t('dashboard.title')} />;
  return <Dashboard>{children}</Dashboard>;
}

function Dashboard({ children }: { children: ReactNode }) {
  const t = useTranslations('dashboard');
  const common = useTranslations('common');
  const { token } = useSession();
  const { data: coop, setData: setCoop, error } = useResource(coopApi.get);
  const note = coop?.reviewNote ?? '';

  return (
    <WorkspaceShell
      title={coop?.name ?? t('title')}
      links={[
        { href: '/dashboard', label: t('overview'), icon: 'chart' },
        { href: '/dashboard/orders', label: t('orders'), icon: 'truck' },
        { href: '/dashboard/products', label: t('products'), icon: 'tag' },
        { href: '/dashboard/story', label: t('story'), icon: 'book' },
        { href: '/dashboard/profile', label: t('profile'), icon: 'store' },
      ]}
    >
      {coop?.status === 'REJECTED' && (
        <p className="notice bg-red-50 text-red-900">{t('rejectedBanner', { note })}</p>
      )}
      {coop?.status === 'SUSPENDED' && (
        <p className="notice bg-red-50 text-red-900">{t('suspendedBanner', { note })}</p>
      )}
      <FormError message={error} />
      {coop && token ? (
        <CooperativeContext value={{ token, coop, setCoop }}>{children}</CooperativeContext>
      ) : (
        !error && <p>{common('loading')}</p>
      )}
    </WorkspaceShell>
  );
}

'use client';

import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { useSession } from '@/components/providers';
import { SignInPrompt } from '@/components/sign-in-prompt';
import { WorkspaceShell } from '@/components/workspace/shell';

/** The admin panel. The API checks the role again on every request. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  const t = useTranslations('admin');
  const common = useTranslations('common');
  const { user, ready } = useSession();
  if (!ready) return <p className="p-6">{common('loading')}</p>;
  if (user?.role !== 'ADMIN') return <SignInPrompt title={t('panel')} />;
  return (
    <WorkspaceShell
      title={t('panel')}
      links={[
        { href: '/admin', label: t('overview'), icon: 'chart' },
        { href: '/admin/cooperatives', label: t('cooperatives'), icon: 'store' },
        { href: '/admin/orders', label: t('orders'), icon: 'truck' },
        { href: '/admin/products', label: t('products'), icon: 'tag' },
        { href: '/admin/people', label: t('users'), icon: 'user' },
        { href: '/admin/activity', label: t('activity'), icon: 'history' },
      ]}
    >
      {children}
    </WorkspaceShell>
  );
}

'use client';

import type { CooperativeDto } from '@lbeldi/shared';
import { useTranslations } from 'next-intl';
import { type KeyboardEvent, useEffect, useState } from 'react';
import { OrdersPanel } from '@/components/dashboard/orders-panel';
import { ProductsPanel } from '@/components/dashboard/products-panel';
import { ProfileForm } from '@/components/dashboard/profile-form';
import { StoryForm } from '@/components/dashboard/story-form';
import { useSession } from '@/components/providers';
import { SignInPrompt } from '@/components/sign-in-prompt';
import { Link } from '@/i18n/navigation';
import { coopApi } from '@/lib/api';
import { useErrorText } from '@/lib/use-error-text';

const TABS = ['profile', 'story', 'products', 'orders'] as const;
type Tab = (typeof TABS)[number];

export default function DashboardPage() {
  const t = useTranslations();
  const errorText = useErrorText();
  const { token, user, ready } = useSession();
  const [tab, setTab] = useState<Tab>('profile');
  const [coop, setCoop] = useState<CooperativeDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (token && user?.role === 'COOP_OWNER') {
      coopApi
        .get(token)
        .then(setCoop)
        .catch((e: unknown) => setError(errorText(e)));
    }
  }, [token, user, errorText]);

  if (!ready) return <p>{t('common.loading')}</p>;
  if (!token || user?.role !== 'COOP_OWNER') return <SignInPrompt title={t('dashboard.title')} />;
  if (error)
    return (
      <p role="alert" className="notice bg-red-50 text-red-800">
        {error}
      </p>
    );
  if (!coop) return <p>{t('common.loading')}</p>;

  // Arrow keys move between tabs, as screen reader users expect from a tab list.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const dir = getComputedStyle(e.currentTarget).direction === 'rtl' ? -step : step;
    const next = TABS[(TABS.indexOf(tab) + dir + TABS.length) % TABS.length];
    setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="h-section">{coop.name}</h1>
        {/* The public page exists once the cooperative is verified. */}
        {coop.status === 'VERIFIED' && (
          <Link href={`/cooperatives/${coop.slug}`} className="btn-secondary">
            {t('common.viewStory')}
          </Link>
        )}
      </div>
      {coop.status === 'PENDING' && (
        <p className="notice bg-amber-50 text-amber-900">{t('dashboard.pendingBanner')}</p>
      )}
      {coop.status === 'REJECTED' && (
        <p className="notice bg-red-50 text-red-900">
          {t('dashboard.rejectedBanner', { note: coop.reviewNote ?? '' })}
        </p>
      )}
      <div
        role="tablist"
        aria-label={t('dashboard.title')}
        onKeyDown={onKeyDown}
        className="-mx-4 flex gap-1 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0"
      >
        {TABS.map((key) => (
          <button
            key={key}
            id={`tab-${key}`}
            role="tab"
            type="button"
            aria-selected={tab === key}
            aria-controls={`panel-${key}`}
            tabIndex={tab === key ? 0 : -1}
            onClick={() => setTab(key)}
            className={`-mb-px min-h-11 shrink-0 border-b-2 px-3 text-sm sm:px-4 font-medium ${tab === key ? 'border-madder text-madder' : 'border-transparent text-muted hover:text-ink'}`}
          >
            {t(`dashboard.${key}`)}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'profile' && <ProfileForm coop={coop} token={token} onSaved={setCoop} />}
        {tab === 'story' && <StoryForm coop={coop} token={token} onSaved={setCoop} />}
        {tab === 'products' && <ProductsPanel token={token} />}
        {tab === 'orders' && <OrdersPanel token={token} />}
      </div>
    </div>
  );
}

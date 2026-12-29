'use client';

import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { Icon, type IconName } from '../icons';

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
      <h1 className="h-section">{title}</h1>
      {children}
    </div>
  );
}

const TONES = {
  neutral: 'bg-wool-dark text-ink',
  good: 'bg-olive-soft text-olive',
  waiting: 'bg-amber-100 text-amber-900',
  bad: 'bg-red-50 text-red-800',
} as const;
export type Tone = keyof typeof TONES;

/** Which colour a state wears. The words next to it always say the same. */
export const STATUS_TONE: Record<string, Tone> = {
  PENDING: 'waiting',
  VERIFIED: 'good',
  REJECTED: 'bad',
  SUSPENDED: 'bad',
  PENDING_PAYMENT: 'neutral',
  PAID: 'waiting',
  PROCESSING: 'waiting',
  SHIPPED: 'good',
  DELIVERED: 'good',
  CANCELLED: 'bad',
  DRAFT: 'neutral',
  ACTIVE: 'good',
  ARCHIVED: 'neutral',
};

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}

/** One figure, with what it was before when that helps to read it. */
export function Stat({ label, value, note }: { label: string; value: ReactNode; note?: string }) {
  return (
    <div className="card p-4 sm:p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </div>
  );
}

/** Work that waits, as a link to the place where it is done. */
export function Waiting({
  href,
  icon,
  count,
  label,
}: {
  href: string;
  icon: IconName;
  count: number;
  label: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className="flex min-h-14 items-center gap-3 px-4 py-3 text-sm hover:bg-wool sm:px-5"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-amber-100 text-amber-900">
          <Icon name={icon} />
        </span>
        <span className="flex-1">{label}</span>
        <span className="text-lg font-semibold">{count}</span>
        <Icon name="arrow" className="h-4 w-4 text-muted" />
      </Link>
    </li>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-line px-6 py-10 text-center text-muted">
      {children}
    </p>
  );
}

export function Pager({
  page,
  pageSize,
  total,
  onChange,
}: {
  page: number;
  pageSize: number;
  total: number;
  onChange: (page: number) => void;
}) {
  const t = useTranslations('workspace');
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
      <p role="status">{t('found', { count: total })}</p>
      {pages > 1 && (
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="btn-secondary"
            disabled={page <= 1}
            onClick={() => onChange(page - 1)}
          >
            {t('previous')}
          </button>
          {t('pageOf', { page, total: pages })}
          <button
            type="button"
            className="btn-secondary"
            disabled={page >= pages}
            onClick={() => onChange(page + 1)}
          >
            {t('next')}
          </button>
        </div>
      )}
    </div>
  );
}

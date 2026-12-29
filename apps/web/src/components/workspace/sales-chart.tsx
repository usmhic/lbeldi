'use client';

import { type AdminOverviewDto, type Locale, formatTotal } from '@lbeldi/shared';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

type Day = AdminOverviewDto['days'][number];

/** The next round number, so that the lines of the scale fall on 1, 2, 2.5 or 5 of something. */
export function niceCeiling(value: number): number {
  if (value <= 0) return 1;
  const unit = 10 ** Math.floor(Math.log10(value));
  return ([1, 2, 2.5, 5, 10].find((step) => step * unit >= value) ?? 10) * unit;
}

/** Sales per day as columns. Pointing at a day reads it out, and the table holds every number. */
export function SalesChart({ days }: { days: Day[] }) {
  const t = useTranslations('workspace');
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const [active, setActive] = useState<number | null>(null);
  const top = niceCeiling(Math.max(...days.map((day) => day.salesMad / 100)));
  const money = (mad: number) => formatTotal(mad, locale);
  // The days have no time: read them as UTC so that no time zone moves them.
  const date = (day: Day, style: { month: 'short' | 'long' }) =>
    format.dateTime(new Date(day.date), { day: 'numeric', timeZone: 'UTC', ...style });
  const day = active === null ? null : days[active];

  return (
    <section className="card p-4 sm:p-5" aria-labelledby="sales-chart">
      <div className="mb-4 flex min-h-12 flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <h2 id="sales-chart" className="font-semibold">
          {t('salesChart')}
        </h2>
        <p className="text-sm text-muted" aria-hidden>
          {day && (
            <>
              <strong className="text-base text-ink">{money(day.salesMad)}</strong>{' '}
              {t('orderCount', { count: day.orders })} · {date(day, { month: 'long' })}
            </>
          )}
        </p>
      </div>
      <div className="flex gap-2" aria-hidden onPointerLeave={() => setActive(null)}>
        <div className="flex h-44 flex-col justify-between text-end text-xs text-muted tabular-nums">
          {[top, top / 2, 0].map((value) => (
            <span key={value} className="-my-2">
              {format.number(value, { notation: 'compact' })}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div className="relative h-44">
            {[0, 50].map((from) => (
              <div
                key={from}
                className="absolute inset-x-0 border-t border-line"
                style={{ top: `${from}%` }}
              />
            ))}
            <div className="absolute inset-0 flex border-b border-muted/50">
              {days.map((d, i) => (
                <div
                  key={d.date}
                  onPointerEnter={() => setActive(i)}
                  className="flex h-full flex-1 items-end justify-center px-px"
                >
                  <div
                    className={`w-full max-w-6 rounded-t bg-madder ${active === null || active === i ? '' : 'opacity-45'}`}
                    style={{ height: `${(d.salesMad / 100 / top) * 100}%` }}
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 flex justify-between text-xs text-muted">
            {[0, Math.floor(days.length / 2), days.length - 1].map((i) => (
              <span key={i}>{date(days[i], { month: 'short' })}</span>
            ))}
          </div>
        </div>
      </div>
      <details className="mt-3 text-sm">
        <summary className="link cursor-pointer">{t('asTable')}</summary>
        <table className="mt-2 w-full max-w-md text-start">
          <thead className="text-xs text-muted">
            <tr>
              <th className="py-1.5 text-start font-medium">{t('day')}</th>
              <th className="py-1.5 text-end font-medium">{t('sales')}</th>
              <th className="py-1.5 text-end font-medium">{t('orders')}</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {days.map((d) => (
              <tr key={d.date} className="border-t border-line">
                <td className="py-1.5">{date(d, { month: 'long' })}</td>
                <td className="py-1.5 text-end">{money(d.salesMad)}</td>
                <td className="py-1.5 text-end">{d.orders}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}

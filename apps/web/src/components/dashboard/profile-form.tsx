'use client';

import { type CooperativeDto, REGIONS, type Region } from '@lbeldi/shared';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { coopApi } from '@/lib/api';
import { Field, FormError, SaveBar } from '@/components/field';
import { ImageField } from './image-field';
import { useSaver } from './use-saver';

export function ProfileForm({
  coop,
  token,
  onSaved,
}: {
  coop: CooperativeDto;
  token: string;
  onSaved: (c: CooperativeDto) => void;
}) {
  const t = useTranslations();
  const [form, setForm] = useState({
    name: coop.name,
    region: coop.region,
    city: coop.city ?? '',
    foundedYear: coop.foundedYear?.toString() ?? '',
    memberCount: coop.memberCount?.toString() ?? '',
    womenLed: coop.womenLed,
    contactEmail: coop.contactEmail ?? '',
    phone: coop.phone ?? '',
    certifications: coop.certifications.join(', '),
  });
  const [logoUrl, setLogoUrl] = useState(coop.logoUrl);
  const [coverUrl, setCoverUrl] = useState(coop.coverUrl);
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [key]: e.target.value });
  const { busy, saved, error, run } = useSaver(
    () =>
      coopApi.update(token, {
        name: form.name,
        region: form.region as Region,
        city: form.city,
        foundedYear: form.foundedYear ? Number(form.foundedYear) : null,
        memberCount: form.memberCount ? Number(form.memberCount) : null,
        womenLed: form.womenLed,
        logoUrl: logoUrl || null,
        coverUrl: coverUrl || null,
        contactEmail: form.contactEmail || null,
        phone: form.phone || null,
        certifications: form.certifications
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    onSaved,
  );

  return (
    <form
      className="card grid gap-5 p-5 sm:p-6 md:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        void run();
      }}
    >
      <div className="md:col-span-2">
        <FormError message={error} />
      </div>
      <Field label={t('dashboard.name')}>
        {(p) => (
          <input {...p} className="input" value={form.name} onChange={set('name')} required />
        )}
      </Field>
      <Field label={t('auth.region')}>
        {(p) => (
          <select {...p} className="input" value={form.region} onChange={set('region')}>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {t(`regions.${r}`)}
              </option>
            ))}
          </select>
        )}
      </Field>
      <Field label={t('dashboard.city')}>
        {(p) => <input {...p} className="input" value={form.city} onChange={set('city')} />}
      </Field>
      <Field label={t('dashboard.foundedYear')}>
        {(p) => (
          <input
            {...p}
            className="input"
            type="number"
            inputMode="numeric"
            min={1900}
            max={2100}
            value={form.foundedYear}
            onChange={set('foundedYear')}
          />
        )}
      </Field>
      <Field label={t('dashboard.memberCount')}>
        {(p) => (
          <input
            {...p}
            className="input"
            type="number"
            inputMode="numeric"
            min={1}
            value={form.memberCount}
            onChange={set('memberCount')}
          />
        )}
      </Field>
      <label className="flex min-h-11 items-center gap-3 self-end text-sm font-medium">
        <input
          type="checkbox"
          className="h-5 w-5 accent-madder"
          checked={form.womenLed}
          onChange={(e) => setForm({ ...form, womenLed: e.target.checked })}
        />
        {t('common.womenLed')}
      </label>
      <ImageField
        label={t('dashboard.logo')}
        value={logoUrl}
        onChange={setLogoUrl}
        aspect="aspect-square"
      />
      <ImageField label={t('dashboard.cover')} value={coverUrl} onChange={setCoverUrl} />
      <Field label={t('auth.email')}>
        {(p) => (
          <input
            {...p}
            className="input"
            dir="ltr"
            type="email"
            autoComplete="email"
            value={form.contactEmail}
            onChange={set('contactEmail')}
          />
        )}
      </Field>
      <Field label={t('checkout.phone')}>
        {(p) => (
          <input
            {...p}
            className="input"
            dir="ltr"
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={set('phone')}
          />
        )}
      </Field>
      <Field label={t('coop.certifications')} className="md:col-span-2">
        {(p) => (
          <input
            {...p}
            className="input"
            value={form.certifications}
            onChange={set('certifications')}
          />
        )}
      </Field>
      <div className="md:col-span-2">
        <SaveBar
          busy={busy}
          saved={saved}
          label={t('common.save')}
          savedLabel={t('common.saved')}
        />
      </div>
    </form>
  );
}

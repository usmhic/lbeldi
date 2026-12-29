'use client';

import { REGIONS } from '@lbeldi/shared';
import { useTranslations } from 'next-intl';
import { Field } from './field';

/** What a cooperative says about itself first. The rest can wait for its dashboard. */
export function CooperativeFields() {
  const t = useTranslations();
  return (
    <>
      <Field label={t('auth.cooperativeName')}>
        {(p) => (
          <input
            {...p}
            name="cooperativeName"
            required
            minLength={2}
            maxLength={120}
            autoComplete="organization"
            className="input"
          />
        )}
      </Field>
      <Field label={t('auth.region')}>
        {(p) => (
          <select {...p} name="region" required className="input">
            {REGIONS.map((region) => (
              <option key={region} value={region}>
                {t(`regions.${region}`)}
              </option>
            ))}
          </select>
        )}
      </Field>
    </>
  );
}

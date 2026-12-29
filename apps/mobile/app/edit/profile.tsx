import type { CooperativeDto } from '@lbeldi/shared';
import { useState } from 'react';
import { CoopForm, WithCooperative } from '@/parts/coop-form';
import { PhotosField } from '@/parts/photos-field';
import { RegionChips } from '@/parts/region-chips';
import { useStore } from '@/state/store';
import { Field, Section, Toggle } from '@/ui';

export default function EditProfile() {
  return <WithCooperative form={(coop) => <ProfileForm coop={coop} />} />;
}

const text = (value: string | number | null | undefined) => value?.toString() ?? '';
const number = (value: string) => (value.trim() ? Number(value) : null);

function ProfileForm({ coop }: { coop: CooperativeDto }) {
  const { t } = useStore();
  const [form, setForm] = useState({
    name: coop.name,
    region: coop.region,
    city: text(coop.city),
    phone: text(coop.phone),
    contactEmail: text(coop.contactEmail),
    foundedYear: text(coop.foundedYear),
    memberCount: text(coop.memberCount),
    womenLed: coop.womenLed,
    logoUrl: coop.logoUrl ?? null,
    coverUrl: coop.coverUrl ?? null,
  });
  const change = (some: Partial<typeof form>) => setForm((now) => ({ ...now, ...some }));

  return (
    <CoopForm
      disabled={form.name.trim().length < 2}
      changes={() => ({
        ...form,
        phone: form.phone.trim() || null,
        contactEmail: form.contactEmail.trim() || null,
        foundedYear: number(form.foundedYear),
        memberCount: number(form.memberCount),
      })}
    >
      <Section>
        <Field
          label={t('dashboard.name')}
          required
          value={form.name}
          onChangeText={(name) => change({ name })}
        />
        <RegionChips value={form.region} onChange={(region) => change({ region })} />
        <Field
          label={t('dashboard.city')}
          value={form.city}
          onChangeText={(city) => change({ city })}
          autoCapitalize="words"
          autoComplete="postal-address-locality"
          textContentType="addressCity"
        />
        <Field
          label={t('checkout.phone')}
          value={form.phone}
          onChangeText={(phone) => change({ phone })}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
        />
        <Field
          label={t('auth.email')}
          value={form.contactEmail}
          onChangeText={(contactEmail) => change({ contactEmail })}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
        />
      </Section>
      <Section>
        <PhotosField
          label={t('dashboard.logo')}
          photos={form.logoUrl ? [form.logoUrl] : []}
          most={1}
          onChange={([logoUrl]) => change({ logoUrl: logoUrl ?? null })}
        />
        <PhotosField
          label={t('dashboard.cover')}
          photos={form.coverUrl ? [form.coverUrl] : []}
          most={1}
          onChange={([coverUrl]) => change({ coverUrl: coverUrl ?? null })}
        />
      </Section>
      <Section>
        <Field
          label={t('dashboard.foundedYear')}
          value={form.foundedYear}
          onChangeText={(foundedYear) => change({ foundedYear })}
          keyboardType="number-pad"
          maxLength={4}
        />
        <Field
          label={t('dashboard.memberCount')}
          value={form.memberCount}
          onChangeText={(memberCount) => change({ memberCount })}
          keyboardType="number-pad"
          maxLength={6}
        />
        <Toggle
          label={t('common.womenLed')}
          value={form.womenLed}
          onChange={(womenLed) => change({ womenLed })}
        />
      </Section>
    </CoopForm>
  );
}

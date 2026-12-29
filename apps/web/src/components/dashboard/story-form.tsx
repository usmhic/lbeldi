'use client';

import { type CooperativeDto, type StorySectionInput } from '@lbeldi/shared';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { LocalizedField } from '@/components/localized-field';
import { coopApi } from '@/lib/api';
import { FormError, SaveBar } from '@/components/field';
import { ImageField } from './image-field';
import { useSaver } from './use-saver';

export function StoryForm({
  coop,
  token,
  onSaved,
}: {
  coop: CooperativeDto;
  token: string;
  onSaved: (c: CooperativeDto) => void;
}) {
  const t = useTranslations();
  const [tagline, setTagline] = useState(coop.tagline);
  const [story, setStory] = useState(coop.story);
  const [sections, setSections] = useState<StorySectionInput[]>(
    coop.storySections.map((s) => ({ title: s.title, body: s.body, imageUrl: s.imageUrl })),
  );
  const { busy, saved, error, run } = useSaver(
    () =>
      coopApi.update(token, {
        tagline,
        story,
        storySections: sections.map((s) => ({ ...s, imageUrl: s.imageUrl || null })),
      }),
    onSaved,
  );
  const update = (i: number, patch: Partial<StorySectionInput>) =>
    setSections(sections.map((s, j) => (j === i ? { ...s, ...patch } : s)));

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        void run();
      }}
    >
      <p className="text-sm text-muted">{t('dashboard.translateHint')}</p>
      <FormError message={error} />
      <div className="card space-y-6 p-5 sm:p-6">
        <LocalizedField label={t('dashboard.taglineLabel')} value={tagline} onChange={setTagline} />
        <LocalizedField
          label={t('dashboard.storyLabel')}
          value={story}
          onChange={setStory}
          multiline
        />
      </div>
      <h2 className="font-display text-xl font-semibold">{t('dashboard.sections')}</h2>
      {sections.map((section, i) => (
        <div key={i} className="card space-y-5 p-5 sm:p-6">
          <LocalizedField
            label={t('dashboard.sectionTitle')}
            value={section.title}
            onChange={(title) => update(i, { title })}
          />
          <LocalizedField
            label={t('dashboard.sectionBody')}
            value={section.body}
            onChange={(body) => update(i, { body })}
            multiline
          />
          <ImageField
            label={t('dashboard.photo')}
            value={section.imageUrl}
            onChange={(imageUrl) => update(i, { imageUrl })}
          />
          <button
            type="button"
            className="btn-ghost text-red-700"
            onClick={() => setSections(sections.filter((_, j) => j !== i))}
          >
            {t('common.delete')}
          </button>
        </div>
      ))}
      <button
        type="button"
        className="btn-secondary"
        onClick={() => setSections([...sections, { title: {}, body: {}, imageUrl: null }])}
      >
        {t('dashboard.addSection')}
      </button>
      <SaveBar busy={busy} saved={saved} label={t('common.save')} savedLabel={t('common.saved')} />
    </form>
  );
}

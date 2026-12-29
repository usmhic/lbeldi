import type { CooperativeDto } from '@lbeldi/shared';
import { useState } from 'react';
import { CoopForm, WithCooperative } from '@/parts/coop-form';
import { LanguageSegments } from '@/parts/language-segments';
import { useStore } from '@/state/store';
import { Field, Labelled, Notice, Section } from '@/ui';

export default function EditStory() {
  return <WithCooperative form={(coop) => <StoryForm coop={coop} />} />;
}

function StoryForm({ coop }: { coop: CooperativeDto }) {
  const { t, locale } = useStore();
  const [language, setLanguage] = useState(locale);
  const [tagline, setTagline] = useState(coop.tagline);
  const [story, setStory] = useState(coop.story);
  return (
    <CoopForm changes={() => ({ tagline, story })}>
      <Section>
        <Labelled label={t('dashboard.language')}>
          <LanguageSegments value={language} onChange={setLanguage} />
        </Labelled>
        <Field
          label={t('dashboard.taglineLabel')}
          value={tagline[language] ?? ''}
          onChangeText={(text) => setTagline({ ...tagline, [language]: text })}
        />
        <Field
          label={t('dashboard.storyLabel')}
          multiline
          value={story[language] ?? ''}
          onChangeText={(text) => setStory({ ...story, [language]: text })}
        />
      </Section>
      <Notice icon="info" text={t('dashboard.translateHint')} />
      <Notice icon="info" text={t('dashboard.chaptersOnWeb')} />
    </CoopForm>
  );
}

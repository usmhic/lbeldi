import type { Metadata } from 'next';
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { Icon } from '@/components/icons';
import { OpenCooperative } from '@/components/open-cooperative';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('sell');
  return { title: t('title'), description: t('body') };
}

const STEPS = [
  { icon: 'store', title: 'step1Title', body: 'step1Body' },
  { icon: 'shield', title: 'step2Title', body: 'step2Body' },
  { icon: 'truck', title: 'step3Title', body: 'step3Body' },
] as const;

/** What selling on Lbeldi means, and the way in. */
export default function SellPage() {
  const t = useTranslations('sell');
  return (
    <div className="container-page grid gap-10 py-10 md:py-16 lg:grid-cols-[1fr_24rem] lg:gap-16">
      <div>
        <h1 className="h-display">{t('title')}</h1>
        <p className="mt-5 max-w-xl text-lg text-muted">{t('body')}</p>
        <ol className="mt-10 space-y-8">
          {STEPS.map((step) => (
            <li key={step.title} className="flex gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-madder-soft text-madder">
                <Icon name={step.icon} className="h-6 w-6" />
              </span>
              <div className="max-w-lg">
                <h2 className="font-display text-lg font-semibold">{t(step.title)}</h2>
                <p className="text-muted">{t(step.body)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <OpenCooperative />
    </div>
  );
}

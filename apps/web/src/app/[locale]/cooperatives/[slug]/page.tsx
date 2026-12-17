import { type Locale, localize } from '@lbeldi/shared';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { Cover } from '@/components/art';
import { ProductCard, VerifiedBadge } from '@/components/cards';
import { ApiError, publicApi } from '@/lib/api';

type Params = Promise<{ locale: Locale; slug: string }>;

async function load(slug: string) {
  try {
    return await publicApi.cooperative(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const coop = await load(slug);
  return { title: coop.name, description: localize(coop.tagline, locale) };
}

/** The cooperative's storytelling page: who they are, where they work, how they make things. */
export default async function CooperativePage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [coop, t, format] = await Promise.all([load(slug), getTranslations(), getFormatter()]);
  const story = localize(coop.story, locale);

  return (
    <article className="space-y-12">
      <header className="card overflow-hidden">
        <Cover src={coop.coverUrl} seed={coop.slug} className="h-56 w-full md:h-72" />
        <div className="space-y-3 p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-3xl font-bold md:text-4xl">{coop.name}</h1>
            <VerifiedBadge status={coop.status} />
          </div>
          <p className="text-lg text-ink/75">{localize(coop.tagline, locale)}</p>
          <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink/60">
            <div>{t(`regions.${coop.region}`)}{coop.city ? `, ${coop.city}` : ''}</div>
            {coop.foundedYear && <div>{t('common.founded', { year: coop.foundedYear })}</div>}
            {coop.memberCount && <div>{t('common.members', { count: coop.memberCount })}</div>}
            {coop.womenLed && <div className="font-medium text-clay">{t('common.womenLed')}</div>}
          </dl>
        </div>
      </header>

      {coop.status !== 'VERIFIED' && (
        <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{t('coop.pendingNotice')}</p>
      )}

      <section className="grid gap-10 md:grid-cols-[2fr_1fr]">
        <div className="space-y-8">
          {story && (
            <div>
              <h2 className="mb-3 font-serif text-2xl font-bold">{t('coop.ourStory')}</h2>
              <p className="whitespace-pre-line text-lg leading-relaxed text-ink/80">{story}</p>
            </div>
          )}
          {coop.storySections.map((section, i) => (
            <div key={section.id} className="grid items-center gap-6 md:grid-cols-2">
              <Cover
                src={section.imageUrl}
                seed={`${coop.slug}-${i}`}
                className={`h-52 w-full rounded-2xl ${i % 2 ? 'md:order-2' : ''}`}
              />
              <div>
                <h3 className="mb-2 font-serif text-xl font-semibold text-majorelle">{localize(section.title, locale)}</h3>
                <p className="whitespace-pre-line text-ink/75">{localize(section.body, locale)}</p>
              </div>
            </div>
          ))}
        </div>
        <aside className="card h-fit space-y-4 p-6 text-sm">
          {coop.verifiedAt && (
            <p className="text-majorelle">
              {t('coop.verifiedNote', { date: format.dateTime(new Date(coop.verifiedAt), { dateStyle: 'long' }) })}
            </p>
          )}
          {coop.certifications.length > 0 && (
            <div>
              <h3 className="mb-1 font-semibold">{t('coop.certifications')}</h3>
              <ul className="list-inside list-disc text-ink/70">
                {coop.certifications.map((c) => <li key={c}>{c}</li>)}
              </ul>
            </div>
          )}
          {(coop.contactEmail || coop.phone) && (
            <div>
              <h3 className="mb-1 font-semibold">{t('coop.contact')}</h3>
              {coop.contactEmail && <p dir="ltr" className="text-start">{coop.contactEmail}</p>}
              {coop.phone && <p dir="ltr" className="text-start">{coop.phone}</p>}
            </div>
          )}
        </aside>
      </section>

      <section className="space-y-6">
        <h2 className="font-serif text-2xl font-bold">{t('coop.productsBy', { name: coop.name })}</h2>
        {coop.products?.length ? (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
            {coop.products.map((p) => <ProductCard key={p.id} product={p} locale={locale} />)}
          </div>
        ) : (
          <p className="text-ink/60">{t('coop.noProducts')}</p>
        )}
      </section>
    </article>
  );
}

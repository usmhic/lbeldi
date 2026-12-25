import { type Locale, localize } from '@lbeldi/shared';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { Cover } from '@/components/art';
import { ProductCard, VerifiedBadge } from '@/components/cards';
import { Icon } from '@/components/icons';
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
  const facts = [
    {
      label: t('coop.region'),
      value: `${t(`regions.${coop.region}`)}${coop.city ? `, ${coop.city}` : ''}`,
    },
    coop.foundedYear
      ? { label: t('dashboard.foundedYear'), value: String(coop.foundedYear) }
      : null,
    coop.memberCount
      ? { label: t('dashboard.memberCount'), value: String(coop.memberCount) }
      : null,
  ].filter((f): f is { label: string; value: string } => f !== null);

  return (
    <article>
      <header className="container-page pt-5 md:pt-8">
        <div className="relative overflow-hidden rounded-3xl">
          <Cover src={coop.coverUrl} seed={coop.slug} className="h-80 w-full md:h-96" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/65 via-45% to-ink/0" />
          <div className="absolute inset-x-0 bottom-0 space-y-3 p-6 text-white md:p-10">
            <div className="flex flex-wrap items-center gap-2">
              <VerifiedBadge status={coop.status} />
              {coop.womenLed && (
                <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-madder">
                  {t('common.womenLed')}
                </span>
              )}
            </div>
            <div className="flex items-center gap-4">
              {coop.logoUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- uploaded or external image
                <img
                  src={coop.logoUrl}
                  alt=""
                  className="h-14 w-14 shrink-0 rounded-2xl bg-white object-cover ring-2 ring-white/80 md:h-16 md:w-16"
                />
              )}
              <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
                {coop.name}
              </h1>
            </div>
            <p className="line-clamp-3 max-w-2xl text-white/90 md:text-lg">
              {localize(coop.tagline, locale)}
            </p>
          </div>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-4 border-b border-line pb-8 sm:grid-cols-3">
          {facts.map((f) => (
            <div key={f.label}>
              <dt className="text-xs text-muted">{f.label}</dt>
              <dd className="mt-1 font-semibold">{f.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      {coop.status !== 'VERIFIED' && (
        <p className="container-page mt-6">
          <span className="notice block bg-amber-50 text-amber-900">{t('coop.pendingNotice')}</span>
        </p>
      )}

      <div className="container-page grid gap-12 py-10 lg:grid-cols-[1fr_320px] md:py-12">
        <div className="space-y-14">
          {story && (
            <section className="space-y-4">
              <p className="eyebrow">{t('coop.ourStory')}</p>
              <p className="font-display text-xl leading-relaxed whitespace-pre-line sm:text-2xl md:text-[28px]">
                {story}
              </p>
            </section>
          )}
          {coop.storySections.map((section, i) => (
            <section key={section.id} className="grid items-center gap-5 md:grid-cols-2 md:gap-8">
              <Cover
                src={section.imageUrl}
                seed={`${coop.slug}-${i}`}
                alt={localize(section.title, locale)}
                className={`aspect-[4/3] w-full rounded-3xl ${i % 2 ? 'md:order-2' : ''}`}
              />
              <div className="space-y-3">
                <p className="eyebrow">{t('coop.chapter', { n: i + 1 })}</p>
                <h2 className="font-display text-2xl font-semibold">
                  {localize(section.title, locale)}
                </h2>
                <p className="leading-relaxed whitespace-pre-line text-muted">
                  {localize(section.body, locale)}
                </p>
              </div>
            </section>
          ))}
        </div>

        <aside className="h-fit space-y-6 lg:sticky lg:top-24">
          {coop.status === 'VERIFIED' && (
            <div className="space-y-4 rounded-2xl border border-majorelle/20 bg-majorelle-soft/50 p-6">
              <p className="flex items-center gap-2 font-semibold text-majorelle">
                <Icon name="shield" />
                {t('coop.verifiedTitle')}
              </p>
              <ul className="space-y-2 text-sm">
                {(['check1', 'check2', 'check3'] as const).map((k) => (
                  <li key={k} className="flex gap-2">
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-olive" />
                    {t(`coop.${k}`)}
                  </li>
                ))}
              </ul>
              {coop.verifiedAt && (
                <p className="text-xs text-muted">
                  {t('coop.verifiedNote', {
                    date: format.dateTime(new Date(coop.verifiedAt), { dateStyle: 'long' }),
                  })}
                </p>
              )}
            </div>
          )}
          {coop.certifications.length > 0 && (
            <div className="card space-y-3 p-6">
              <h2 className="font-semibold">{t('coop.certifications')}</h2>
              <ul className="flex flex-wrap gap-2">
                {coop.certifications.map((c) => (
                  <li
                    key={c}
                    className="rounded-full bg-olive-soft px-3 py-1 text-xs font-medium text-olive"
                  >
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {(coop.contactEmail || coop.phone) && (
            <div className="card space-y-2 p-6 text-sm">
              <h2 className="font-semibold">{t('coop.contact')}</h2>
              {coop.contactEmail && (
                <p>
                  <a
                    href={`mailto:${coop.contactEmail}`}
                    dir="ltr"
                    className="break-all text-muted underline-offset-2 hover:text-ink hover:underline"
                  >
                    {coop.contactEmail}
                  </a>
                </p>
              )}
              {coop.phone && (
                <p>
                  <a
                    href={`tel:${coop.phone.replace(/[^\d+]/g, '')}`}
                    dir="ltr"
                    className="text-muted underline-offset-2 hover:text-ink hover:underline"
                  >
                    {coop.phone}
                  </a>
                </p>
              )}
            </div>
          )}
        </aside>
      </div>

      <section className="container-page space-y-8 border-t border-line pt-12">
        <h2 className="h-section">{t('coop.productsBy', { name: coop.name })}</h2>
        {coop.products?.length ? (
          <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-4">
            {coop.products.map((p) => (
              <ProductCard
                key={p.id}
                product={{ ...p, cooperative: { ...p.cooperative, status: coop.status } }}
                locale={locale}
              />
            ))}
          </div>
        ) : (
          <p className="text-muted">{t('coop.noProducts')}</p>
        )}
      </section>
    </article>
  );
}

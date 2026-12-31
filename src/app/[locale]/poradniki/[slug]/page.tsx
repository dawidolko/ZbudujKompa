/* Side index: Stays beside the procedure and marks the step being read, as the thumb index of a service manual
   does.
   SceneLink: From a step to the same step of the 3D page, where there is one.
   HowTo describes an ordered procedure, which is exactly what a guide is, and lets search engines surface the
   individual steps. */
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/Badge';
import { Callout } from '@/components/ui/Callout';
import { LinkCard } from '@/components/ui/Card';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { PageHeader, SectionHeading } from '@/components/layout/PageHeader';
import { JsonLd } from '@/components/seo/JsonLd';
import { ClockIcon, CubeIcon, WrenchIcon } from '@/components/ui/Icon';
import { GuideChecklist } from '@/components/guides/GuideChecklist';
import { SideIndex } from '@/components/guides/SideIndex';
import { StepDiagram } from '@/components/diagrams';
import { getDictionary } from '@/i18n';
import { isLocale, localePath, locales, localeTags, type Locale } from '@/i18n/config';
import { stepForGuide } from '@/lib/build3d/steps';
import { getGuide, guides, readingTime } from '@/lib/guides';
import { absoluteLocaleUrl, pageMetadata } from '@/lib/site';
import { formatDate, t } from '@/lib/utils';

type Params = { locale: string; slug: string };

export function generateStaticParams(): Params[] {
  return locales.flatMap((locale) => guides.map((guide) => ({ locale, slug: guide.slug })));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};

  const guide = getGuide(slug);
  if (!guide) return {};

  const title = t(guide.title, locale);

  return pageMetadata({
    locale,
    path: `/poradniki/${slug}`,
    label: title,
    description: t(guide.summary, locale),
    titleHints:
      locale === 'pl'
        ? ['poradnik krok po kroku', 'poradnik']
        : ['a step-by-step guide', 'a guide'],
    cta:
      locale === 'pl'
        ? ['Przeczytaj poradnik krok po kroku.', 'Przeczytaj poradnik.']
        : ['Read the step-by-step guide.', 'Read the guide.'],
    ogTitle: title,
    type: 'article',
    modifiedTime: guide.updated,
  });
}

export default async function GuidePage({ params }: { params: Promise<Params> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const guide = getGuide(slug);
  if (!guide) notFound();

  const typedLocale: Locale = locale;
  const dict = getDictionary(typedLocale);

  const related = guide.related
    .map((relatedSlug) => getGuide(relatedSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const totalMinutes = guide.steps.reduce((sum, step) => sum + (step.minutes ?? 0), 0);

  const difficultyLabel = {
    beginner: dict.builds.difficultyBeginner,
    intermediate: dict.builds.difficultyIntermediate,
    advanced: dict.builds.difficultyAdvanced,
  };

  return (
    <>
      <Breadcrumbs
        locale={typedLocale}
        items={[
          { href: '/poradniki', label: dict.guides.title },
          { label: t(guide.title, typedLocale) },
        ]}
      />

      <PageHeader
        photo="hero-workbench"
        locale={typedLocale}
        eyebrow={dict.guides.category[guide.category]}
        title={t(guide.title, typedLocale)}
        lead={t(guide.summary, typedLocale)}
        meta={
          <>
            <Badge tone="neutral">{dict.guides.readingTime(readingTime(guide, typedLocale))}</Badge>
            <Badge tone="neutral">{difficultyLabel[guide.difficulty]}</Badge>
            {totalMinutes > 0 ? (
              <Badge tone="brand">{dict.guides.minutes(totalMinutes)}</Badge>
            ) : null}
            <span className="text-xs text-text-muted">
              {dict.guides.updated(formatDate(guide.updated, typedLocale))}
            </span>
          </>
        }
      />

      <div className="container-page grid gap-8 pb-14 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12">
        <div className="lg:sticky lg:top-20 lg:self-start">
          <SideIndex
            headingId="toc-heading"
            items={guide.steps.map((step) => ({ id: step.id, title: t(step.title, typedLocale) }))}
            numbered
            locale={typedLocale}
          >
            <div className="mt-5">
              <GuideChecklist guide={guide} locale={typedLocale} />
            </div>
          </SideIndex>
        </div>

        <div className="min-w-0">
          <ol className="procedure">
            {guide.steps.map((step, index) => (
              <li key={step.id} id={step.id} className="step scroll-mt-20">
                <span className="step-pad" aria-hidden="true">
                  {index + 1}
                </span>
                <article className="min-w-0">
                  <p className="spec-label">{dict.guides.stepOf(index + 1, guide.steps.length)}</p>

                  <h2 className="font-display mt-1 text-xl font-semibold text-text-primary md:text-2xl">
                    {t(step.title, typedLocale)}
                  </h2>

                  {step.minutes || step.tools ? (
                    <div className="spec-label mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                      {step.minutes ? (
                        <span className="inline-flex items-center gap-1.5">
                          <ClockIcon className="size-4" aria-hidden="true" />
                          {dict.guides.minutes(step.minutes)}
                        </span>
                      ) : null}
                      {step.tools ? (
                        <span className="inline-flex items-center gap-1.5">
                          <WrenchIcon className="size-4" aria-hidden="true" />
                          {dict.guides.toolsNeeded}: {t(step.tools, typedLocale).join(', ')}
                        </span>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="prose-guide mt-3 max-w-[42rem]">
                    {t(step.body, typedLocale).map((paragraph, paragraphIndex) => (
                      <p key={paragraphIndex}>{paragraph}</p>
                    ))}
                  </div>

                  <div className="max-w-[46rem]">
                    <StepDiagram guideSlug={guide.slug} stepId={step.id} locale={typedLocale} />
                  </div>

                  <SceneLink
                    href={localePath(typedLocale, '/skladanie-3d')}
                    step={stepForGuide(guide.slug, step.id)}
                    label={dict.guides.showIn3d}
                    title={t(step.title, typedLocale)}
                  />

                  {step.warning ? (
                    <div className="mt-4 max-w-[42rem]">
                      <Callout tone="warning" label={dict.guides.warning}>
                        {t(step.warning, typedLocale)}
                      </Callout>
                    </div>
                  ) : null}
                </article>
              </li>
            ))}
          </ol>

          {related.length > 0 ? (
            <section className="mt-14">
              <SectionHeading title={dict.guides.related} id="related" />
              <ul className="grid gap-4 sm:grid-cols-2">
                {related.map((relatedGuide) => (
                  <li key={relatedGuide.slug} className="flex">
                    <LinkCard
                      className="w-full"
                      href={localePath(typedLocale, `/poradniki/${relatedGuide.slug}`)}
                      title={t(relatedGuide.title, typedLocale)}
                      description={t(relatedGuide.summary, typedLocale)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <p className="mt-10">
            <Link
              href={localePath(typedLocale, '/poradniki')}
              className="rounded-xs text-sm font-semibold text-text-brand underline underline-offset-2 focus-ring"
            >
              {dict.common.backTo(dict.guides.title)}
            </Link>
          </p>
        </div>
      </div>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'HowTo',
          name: t(guide.title, typedLocale),
          description: t(guide.summary, typedLocale),
          inLanguage: localeTags[typedLocale],
          url: absoluteLocaleUrl(typedLocale, `/poradniki/${guide.slug}`),
          dateModified: guide.updated,
          ...(totalMinutes > 0 ? { totalTime: `PT${totalMinutes}M` } : {}),
          step: guide.steps.map((step, index) => ({
            '@type': 'HowToStep',
            position: index + 1,
            name: t(step.title, typedLocale),
            text: t(step.body, typedLocale).join(' '),
            url: `${absoluteLocaleUrl(typedLocale, `/poradniki/${guide.slug}`)}#${step.id}`,
          })),
        }}
      />
    </>
  );
}

function SceneLink({
  href,
  step,
  label,
  title,
}: {
  href: string;
  step: string | null;
  label: string;
  title: string;
}) {
  if (!step) return null;
  return (
    <Link
      href={`${href}?krok=${step}#scena`}
      prefetch={false}
      className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-text-brand underline underline-offset-2 focus-ring"
    >
      <CubeIcon className="size-4" />
      {label}
      <span className="sr-only">: {title}</span>
    </Link>
  );
}

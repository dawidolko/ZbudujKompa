import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/Badge';
import { LinkCard } from '@/components/ui/Card';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Price } from '@/components/parts/Price';
import { PriceChecked } from '@/components/parts/PriceChecked';
import { PageHeader } from '@/components/layout/PageHeader';
import { getDictionary } from '@/i18n';
import { isLocale, localePath, locales, type Locale } from '@/i18n/config';
import { builds, buildTotal } from '@/lib/builds';
import { pageMetadata } from '@/lib/site';
import { t } from '@/lib/utils';

type Params = { locale: string };

export function generateStaticParams(): Params[] {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);

  return pageMetadata({
    locale,
    path: '/zestawy',
    label: dict.builds.title,
    description: dict.builds.lead,
    descriptionExtra:
      locale === 'pl'
        ? 'Gry w 1080p i 1440p, Mini-ITX, HTPC, stacja robocza i serwer domowy.'
        : '1080p and 1440p gaming, Mini-ITX, HTPC, workstation and NAS.',
    titleHints: locale === 'pl' ? ['listy części PC z cenami'] : ['PC parts lists with prices'],
  });
}

export default async function BuildsPage({ params }: { params: Promise<Params> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const typedLocale: Locale = locale;
  const dict = getDictionary(typedLocale);

  const difficultyLabel = {
    beginner: dict.builds.difficultyBeginner,
    intermediate: dict.builds.difficultyIntermediate,
    advanced: dict.builds.difficultyAdvanced,
  };

  return (
    <>
      <Breadcrumbs locale={typedLocale} items={[{ label: dict.builds.title }]} />
      <PageHeader
        photo="workstation"
        locale={typedLocale}
        title={dict.builds.title}
        lead={dict.builds.lead}
      />

      <section className="container-page pb-14">
        <h2 className="sr-only">{dict.builds.title}</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {builds.map((build) => (
            <li key={build.slug} className="flex">
              <LinkCard
                className="w-full"
                href={localePath(typedLocale, `/zestawy/${build.slug}`)}
                eyebrow={
                  <>
                    <Badge tone={build.vendor === 'amd' ? 'amd' : 'intel'}>
                      {build.vendor === 'amd' ? 'AMD' : 'Intel'}
                    </Badge>
                    <Badge tone="neutral">{difficultyLabel[build.difficulty]}</Badge>
                  </>
                }
                title={t(build.name, typedLocale)}
                description={t(build.tagline, typedLocale)}
                footer={
                  <>
                    <div className="text-sm font-semibold text-accent-fg">
                      <Price range={buildTotal(build)} locale={typedLocale} />
                    </div>
                    {buildTotal(build).unpriced > 0 ? (
                      <p className="text-xs text-text-muted">
                        {dict.prices.unpriced(buildTotal(build).unpriced)}
                      </p>
                    ) : null}
                    <p className="mt-1 text-xs text-text-muted">{t(build.useCase, typedLocale)}</p>
                  </>
                }
              />
            </li>
          ))}
        </ul>
        <PriceChecked locale={typedLocale} className="mt-4" />
      </section>
    </>
  );
}

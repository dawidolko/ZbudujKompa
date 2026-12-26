/* generateStaticParams: One page per manufacturer. Brands are slugified rather than URL-encoded, for the same
   reason the tag pages are: encoding a segment that Next also encodes produces a directory whose name
   contains literal percent escapes, and correctly formed requests then 404.
   parts: The categories this brand actually has in the catalogue, so the snippet says what the page lists
   instead of a sentence shared by every brand.
   byCategory: Grouped by category, because a manufacturer making both boards and coolers is common and mixing
   them in one list helps nobody. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { PageHeader, SectionHeading } from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Price } from '@/components/parts/Price';
import { PriceChecked } from '@/components/parts/PriceChecked';
import { PartPriceDetails } from '@/components/parts/PriceLinks';
import { getDictionary } from '@/i18n';
import { isLocale, locales, type Locale } from '@/i18n/config';
import { categoryOrder, getBrands, getPartsByBrand } from '@/lib/parts';
import { pageMetadata } from '@/lib/site';
import { slugify, t } from '@/lib/utils';

type Params = { locale: string; brand: string };

export function generateStaticParams(): Params[] {
  return locales.flatMap((locale) =>
    getBrands().map(({ brand }) => ({ locale, brand: slugify(brand) })),
  );
}

function brandFromSlug(slug: string): string | undefined {
  return getBrands().find(({ brand }) => slugify(brand) === slug)?.brand;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, brand } = await params;
  if (!isLocale(locale)) return {};

  const name = brandFromSlug(brand);
  if (!name) return {};

  const dict = getDictionary(locale);
  const parts = getPartsByBrand(name);
  const categories = categoryOrder
    .filter((category) => parts.some((part) => part.category === category))
    .map((category) => {
      const label = dict.configurator.category[category];
      return /^.[A-Z]/.test(label) ? label : label.charAt(0).toLowerCase() + label.slice(1);
    })
    .join(', ');

  return pageMetadata({
    locale,
    path: `/podzespoly/marka/${brand}`,
    label: name,
    description: dict.parts.brandLead(name),
    descriptionExtra:
      locale === 'pl'
        ? `W katalogu: ${categories}. Parametry, ceny i zgodność z resztą zestawu.`
        : `In the catalogue: ${categories}. Specifications, prices and compatibility with the rest of a build.`,
    titleHints:
      locale === 'pl'
        ? ['podzespoły w katalogu', 'parametry i zgodność podzespołów']
        : ['parts in the catalogue', 'parts, specifications and compatibility'],
  });
}

export default async function BrandPage({ params }: { params: Promise<Params> }) {
  const { locale, brand } = await params;
  if (!isLocale(locale)) notFound();

  const name = brandFromSlug(brand);
  if (!name) notFound();

  const typedLocale: Locale = locale;
  const dict = getDictionary(typedLocale);
  const parts = getPartsByBrand(name);

  const byCategory = categoryOrder
    .map((category) => ({ category, items: parts.filter((part) => part.category === category) }))
    .filter((group) => group.items.length > 0);

  return (
    <>
      <Breadcrumbs
        locale={typedLocale}
        items={[{ href: '/podzespoly', label: dict.parts.title }, { label: name }]}
      />
      <PageHeader eyebrow={dict.parts.filterBrand} title={name} lead={dict.parts.brandLead(name)} />

      <div className="container-page pb-6">
        <PriceChecked locale={typedLocale} />
      </div>

      {byCategory.map((group) => (
        <section key={group.category} className="container-page pb-12">
          <SectionHeading
            title={dict.configurator.category[group.category]}
            id={`category-${group.category}`}
          />
          <ul className="grid gap-3 md:grid-cols-2">
            {group.items.map((part) => (
              <li key={part.id}>
                <article className="flex h-full flex-col footprint p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="h-sans text-text-primary">{part.name}</h3>
                    <Badge tone="neutral">{dict.configurator.tier[part.tier]}</Badge>
                  </div>
                  <div className="mt-1 text-sm font-semibold text-accent-fg">
                    <Price range={part.price} locale={typedLocale} />
                  </div>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-text-secondary">
                    {t(part.note, typedLocale)}
                  </p>
                  <PartPriceDetails part={part} locale={typedLocale} className="mt-3" />
                </article>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

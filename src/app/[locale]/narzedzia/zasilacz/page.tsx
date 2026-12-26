/* description: The on-page lead is two long sentences; the snippet needs a shorter version of the same promise
   to leave room for the call to action. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { PageHeader } from '@/components/layout/PageHeader';
import { PsuCalculator } from '@/components/tools/PsuCalculator';
import { getDictionary } from '@/i18n';
import { isLocale, locales, localeTags, type Locale } from '@/i18n/config';
import { absoluteLocaleUrl, pageMetadata } from '@/lib/site';
import { ToolJsonLd } from '@/components/seo/JsonLd';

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
    path: '/narzedzia/zasilacz',
    label: dict.tools.psu.title,
    description:
      locale === 'pl'
        ? 'Wybierz podzespoły z katalogu albo wpisz ich pobór ręcznie. Kalkulator rozpisze zestaw na części, poda przewody i potrzebny zapas mocy.'
        : 'Pick your parts from the catalogue or enter their power draw by hand. It itemises the build, the cables and the headroom you need.',
    titleHints: locale === 'pl' ? ['ile watów potrzebujesz'] : ['wattage you need'],
    cta: locale === 'pl' ? ['Policz moc zasilacza za darmo.'] : ['Work out the wattage for free.'],
  });
}

export default async function PsuPage({ params }: { params: Promise<Params> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const typedLocale: Locale = locale;
  const dict = getDictionary(typedLocale);

  return (
    <>
      <ToolJsonLd
        name={dict.tools.psu.title}
        description={dict.tools.psu.lead}
        url={absoluteLocaleUrl(typedLocale, '/narzedzia/zasilacz')}
        inLanguage={localeTags[typedLocale]}
      />
      <Breadcrumbs
        locale={typedLocale}
        items={[
          { href: '/narzedzia/zasilacz', label: dict.tools.title },
          { label: dict.tools.psu.title },
        ]}
      />
      <PageHeader
        photo="cables-tidy"
        locale={typedLocale}
        eyebrow={dict.tools.title}
        title={dict.tools.psu.title}
        lead={dict.tools.psu.lead}
      />

      <section className="container-page pb-14">
        <PsuCalculator locale={typedLocale} />
      </section>
    </>
  );
}

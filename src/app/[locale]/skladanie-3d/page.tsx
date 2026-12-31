/* Build3dPage: The 3D assembly trainer. The workbench is a client component; the same steps follow below it as
   plain text rendered on the server, which is what a crawler, a printer or a browser without scripts gets.
   diagrams: Handed to the workbench ready-made, so the drawings used without WebGL cost it no script. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BuildLab } from '@/components/build3d/BuildLab';
import { ShowInScene } from '@/components/build3d/ShowInScene';
import { StepFacts } from '@/components/build3d/StepFacts';
import '@/components/build3d/build3d.css';
import { AirflowDiagram, FrontPanelPins, MotherboardMap } from '@/components/diagrams';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { PageHeader, SectionHeading } from '@/components/layout/PageHeader';
import { JsonLd, ToolJsonLd } from '@/components/seo/JsonLd';
import { getDictionary } from '@/i18n';
import { build3dTexts } from '@/i18n/build3d';
import { isLocale, locales, localeTags, type Locale } from '@/i18n/config';
import { buildSteps } from '@/lib/build3d/steps';
import { absoluteLocaleUrl, pageMetadata } from '@/lib/site';

const PATH = '/skladanie-3d';

type Params = { locale: string };

export function generateStaticParams(): Params[] {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const texts = build3dTexts(locale);

  return pageMetadata({
    locale,
    path: PATH,
    label: texts.title,
    description: `${texts.lead} ${texts.metaExtra}`,
    titleHints: texts.titleHints,
    cta: texts.metaCta,
  });
}

export default async function Build3dPage({ params }: { params: Promise<Params> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const typedLocale: Locale = locale;
  const dict = getDictionary(typedLocale);
  const texts = build3dTexts(typedLocale);
  const steps = buildSteps();
  const url = absoluteLocaleUrl(typedLocale, PATH);

  return (
    <>
      <ToolJsonLd
        name={texts.title}
        description={texts.lead}
        url={url}
        inLanguage={localeTags[typedLocale]}
      />
      <Breadcrumbs
        locale={typedLocale}
        items={[{ href: '/konfigurator', label: dict.tools.title }, { label: texts.title }]}
      />
      <PageHeader title={texts.title} lead={texts.lead} className="b3d-head" />

      <div className="container-page pb-12">
        <BuildLab
          locale={typedLocale}
          diagrams={{
            board: <MotherboardMap locale={typedLocale} />,
            panel: <FrontPanelPins locale={typedLocale} />,
            airflow: <AirflowDiagram locale={typedLocale} />,
          }}
        />
      </div>

      <section className="container-page pb-16" aria-labelledby="kroki">
        <SectionHeading id="kroki" title={texts.text.title} lead={texts.text.lead} />
        <ol className="procedure b3d-text">
          {steps.map((step, index) => (
            <li key={step.id} id={`krok-${step.id}`} className="step scroll-mt-20">
              <span className="step-pad" aria-hidden="true">
                {index + 1}
              </span>
              <article className="min-w-0">
                <h3 className="font-display text-lg font-semibold text-text-primary md:pt-2">
                  {step.title[typedLocale]}
                </h3>
                <StepFacts step={step} locale={typedLocale} texts={texts} />
                <ShowInScene
                  step={step.id}
                  label={texts.text.show}
                  title={step.title[typedLocale]}
                />
              </article>
            </li>
          ))}
        </ol>
      </section>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'HowTo',
          name: texts.title,
          description: texts.lead,
          inLanguage: localeTags[typedLocale],
          url,
          step: steps.map((step, index) => ({
            '@type': 'HowToStep',
            position: index + 1,
            name: step.title[typedLocale],
            text: [step.where, step.how, step.done, step.mistake]
              .map((part) => part[typedLocale])
              .join(' '),
            url: `${url}#krok-${step.id}`,
          })),
        }}
      />
    </>
  );
}

/* StepFacts: The four answers of a step as a definition list, used by the panel beside the scene and by the text
   version of the page, so the two can never say different things. */
import Link from 'next/link';
import { AlertIcon, ExternalIcon } from '@/components/ui/Icon';
import type { Build3dTexts } from '@/i18n/build3d';
import { localePath, type Locale } from '@/i18n/config';
import { sources, type BuildStep } from '@/lib/build3d/steps';

export function StepFacts({
  step,
  locale,
  texts,
}: {
  step: BuildStep;
  locale: Locale;
  texts: Build3dTexts;
}) {
  const rows = [
    { id: 'where', label: texts.facts.where, text: step.where[locale] },
    { id: 'how', label: texts.facts.how, text: step.how[locale] },
    { id: 'done', label: texts.facts.done, text: step.done[locale] },
  ];

  return (
    <>
      <dl className="b3d-facts">
        {rows.map((row) => (
          <div key={row.id}>
            <dt className="spec-label">{row.label}</dt>
            <dd>{row.text}</dd>
          </div>
        ))}
        <div className="b3d-mistake">
          <dt className="spec-label">
            <AlertIcon className="size-4" />
            {texts.facts.mistake}
          </dt>
          <dd>{step.mistake[locale]}</dd>
        </div>
      </dl>

      <ul className="mt-4 space-y-1.5 text-sm">
        <li>
          <Link
            href={`${localePath(locale, `/poradniki/${step.guide.slug}`)}#${step.guide.step}`}
            className="font-semibold text-text-brand underline underline-offset-2 focus-ring"
          >
            {texts.facts.guide}
          </Link>
        </li>
        {step.sources.map((id) => (
          <li key={id} className="text-text-muted">
            {texts.facts.sources}:{' '}
            <a
              href={sources[id].url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-text-secondary underline underline-offset-2 hover:text-text-brand focus-ring"
            >
              {sources[id].label[locale]}
              <ExternalIcon className="ml-1 inline size-3.5" />
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

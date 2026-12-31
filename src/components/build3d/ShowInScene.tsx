/* ShowInScene: The way from a step of the text version up to the same step in the scene. It is a real link with
   the step in its address, so it also works before the scripts have loaded; once they have, the scene hears an
   event and the page does not reload. */
'use client';

import { CubeIcon } from '@/components/ui/Icon';
import type { StepId } from '@/lib/build3d/steps';

export const STEP_EVENT = 'build3d:step';

export function ShowInScene({
  step,
  label,
  title,
}: {
  step: StepId;
  label: string;
  title: string;
}) {
  return (
    <a
      href={`?krok=${step}#scena`}
      onClick={(event) => {
        event.preventDefault();
        window.dispatchEvent(new CustomEvent<StepId>(STEP_EVENT, { detail: step }));
        document.getElementById('scena')?.scrollIntoView();
      }}
      className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-text-brand underline underline-offset-2 focus-ring"
    >
      <CubeIcon className="size-4" />
      {label}
      <span className="sr-only">: {title}</span>
    </a>
  );
}

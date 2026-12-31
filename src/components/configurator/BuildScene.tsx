/* BuildScene: The build in 3D beside the list. Each part chosen flies to its place; a part taken off disappears.
   three.js is fetched with the first choice and not before. Until then a picture shows what the panel is for,
   and without WebGL the flat board does the same job.
   storage: A 2.5-inch drive goes to the bay of the case, everything else to the M.2 slot.
   seen: The last selection drawn. Comparing it during render finds the part that was just added, so its step can
   be played. Several parts at once simply appear. */
'use client';

import { useMemo, useState } from 'react';
import { SceneCanvas, type SceneStatus } from '@/components/build3d/SceneCanvas';
import type { StageState } from '@/components/build3d/scene/stage';
import { optionsFromBuild } from '@/lib/build3d/from-build';
import type { StepId } from '@/lib/build3d/steps';
import { resolveSelection } from '@/lib/parts/selection';
import type { BuildSelection, PartCategory } from '@/lib/parts';
import { asset } from '@/lib/utils';
import { BuildBoard } from './BuildBoard';

const events = {
  onProgress: () => {},
  onEnd: () => {},
  onPick: () => {},
  onPlace: () => {},
  onLost: () => {},
};

function stepOf(category: PartCategory, selection: BuildSelection): StepId | null {
  if (category === 'case') return null;
  if (category !== 'storage') return category;
  const { storage } = resolveSelection(selection);
  return storage?.category === 'storage' && storage.kind !== 'nvme' ? 'ssd' : 'm2';
}

export function BuildScene({
  selection,
  texts,
}: {
  selection: BuildSelection;
  texts: { label: string; empty: string; loading: string };
}) {
  const [status, setStatus] = useState<SceneStatus>('loading');
  const [seen, setSeen] = useState<{
    selection: BuildSelection;
    active: StepId | null;
    run: number;
  }>({ selection, active: null, run: 0 });

  if (seen.selection !== selection) {
    const added = (Object.keys(selection) as PartCategory[]).filter(
      (category) => selection[category] !== seen.selection[category],
    );
    setSeen({
      selection,
      active: added.length === 1 ? stepOf(added[0]!, selection) : null,
      run: seen.run + 1,
    });
  }

  const optionsKey = JSON.stringify(optionsFromBuild(selection));
  const options = useMemo(() => JSON.parse(optionsKey), [optionsKey]);

  const state = useMemo<StageState>(() => {
    const has = (category: PartCategory) => Boolean(selection[category]);
    const done: StageState['done'] = { case: 1, motherboard: 1 };
    for (const category of Object.keys(selection) as PartCategory[]) {
      const step = stepOf(category, selection);
      if (step) done[step] = 1;
    }
    if (has('psu') && has('motherboard')) done.atx24 = done.eps = 1;
    if (has('psu') && has('gpu')) done['gpu-power'] = 1;
    if (has('case') && has('motherboard')) done['front-panel'] = 1;
    return {
      done,
      active: seen.active,
      caseReady: has('case'),
      explode: 0,
      markers: [],
      view: 'show',
      callouts: [],
      stand: { board: has('motherboard'), chassis: has('case'), intro: false },
    };
  }, [selection, seen.active]);

  if (Object.keys(selection).length === 0) {
    return (
      <div className="build-scene">
        <img
          src={asset('/scene/pc-640.webp')}
          alt=""
          width={640}
          height={560}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-contain opacity-45"
        />
        <p className="build-scene-note">
          <span>{texts.empty}</span>
        </p>
      </div>
    );
  }

  if (status === 'none') {
    return (
      <div className="p-3">
        <BuildBoard selection={selection} />
      </div>
    );
  }

  return (
    <div className="build-scene">
      <SceneCanvas
        ref={null}
        options={options}
        state={state}
        run={seen.run}
        animate
        events={events}
        onStatus={setStatus}
        label={texts.label}
        loading={texts.loading}
        fallback={null}
        className="build-canvas"
      />
    </div>
  );
}

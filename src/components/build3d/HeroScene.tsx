/* HeroScene: The finished computer on the home page. The picture is a photograph of the same scene from the same
   place, so it stands there at once and for everyone. On a desktop with a mouse the scene itself takes over once
   the page has gone quiet: the computer comes apart, goes back together and can then be turned. Phones, saved
   data, and readers who asked for less motion keep the picture and never download three.js. */
'use client';

import { useEffect, useMemo, useState } from 'react';
import { defaultOptions } from '@/lib/build3d/options';
import type { StepId } from '@/lib/build3d/steps';
import { asset, cn } from '@/lib/utils';
import { SceneCanvas, prefersStill, type SceneStatus } from './SceneCanvas';
import type { StageState } from './scene/stage';

const steps: StepId[] = [
  'cpu',
  'ram',
  'm2',
  'paste',
  'cooler',
  'case',
  'motherboard',
  'front-panel',
  'psu',
  'ssd',
  'atx24',
  'eps',
  'gpu',
  'gpu-power',
  'check',
];

const events = {
  onProgress: () => {},
  onEnd: () => {},
  onPick: () => {},
  onPlace: () => {},
  onLost: () => {},
};

export function HeroScene({ label, hint }: { label: string; hint: string }) {
  const [live, setLive] = useState(false);
  const [status, setStatus] = useState<SceneStatus>('loading');

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    const wide = matchMedia('(min-width: 64rem) and (hover: hover) and (pointer: fine)').matches;
    if (!wide || connection?.saveData || prefersStill()) return;
    let timer = 0;
    const wait = () => {
      timer = window.setTimeout(() => setLive(true), 900);
    };
    if (document.readyState === 'complete') wait();
    else window.addEventListener('load', wait, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('load', wait);
    };
  }, []);

  const state = useMemo<StageState>(
    () => ({
      done: Object.fromEntries(steps.map((id) => [id, 1])),
      active: null,
      caseReady: true,
      explode: 0,
      markers: [],
      view: 'show',
      callouts: [],
      stand: { board: true, chassis: true, intro: true },
    }),
    [],
  );

  const ready = live && status === 'ready';

  return (
    <div className="hero-scene" data-live={ready ? '' : undefined}>
      <picture>
        <source
          type="image/avif"
          srcSet={`${asset('/scene/pc-640.avif')} 640w, ${asset('/scene/pc-1280.avif')} 1280w`}
          sizes="(min-width: 64rem) 46rem, 100vw"
        />
        <img
          src={asset('/scene/pc-1280.webp')}
          srcSet={`${asset('/scene/pc-640.webp')} 640w, ${asset('/scene/pc-1280.webp')} 1280w`}
          sizes="(min-width: 64rem) 46rem, 100vw"
          alt={label}
          width={1280}
          height={1120}
          fetchPriority="high"
          className={cn('hero-poster', ready && 'opacity-0')}
        />
      </picture>
      {live && status !== 'none' ? (
        <div className="hero-live" aria-hidden="true">
          <SceneCanvas
            ref={null}
            options={defaultOptions}
            state={state}
            run={0}
            animate={false}
            events={events}
            onStatus={setStatus}
            label={label}
            loading=""
            fallback={null}
            className="hero-canvas"
          />
        </div>
      ) : null}
      {ready ? (
        <p className="hero-hint" aria-hidden="true">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

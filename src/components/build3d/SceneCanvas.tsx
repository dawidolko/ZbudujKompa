/* SceneCanvas: The bridge between React and the stage. three.js is fetched here and nowhere else, after the page
   has loaded, so no other page and no first paint waits for it.
   status: `loading` until the scene stands, `none` when the browser has no WebGL, lost it, or the download
   failed. The page then shows the drawing passed as `fallback` and everything else keeps working.
   show: What is on the stage. A change of `run` starts the movement of the step from the beginning.
   reduced: Read at the moment of use, because the setting in the accessibility panel can change at any time. */
'use client';

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import type { BuildOptions } from '@/lib/build3d/options';
import type { Stage, StageEvents, StageState } from './scene/stage';

export type SceneStatus = 'loading' | 'ready' | 'none';

export type SceneHandle = Pick<Stage, 'play' | 'pause' | 'scrub' | 'turn' | 'zoom' | 'reset'>;

export function prefersStill(): boolean {
  return (
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.hasAttribute('data-a11y-motion')
  );
}

export function SceneCanvas({
  ref,
  options,
  state,
  run,
  animate,
  events,
  onStatus,
  label,
  loading,
  fallback,
  className = 'b3d-canvas',
}: {
  ref: Ref<SceneHandle> | null;
  options: BuildOptions;
  state: StageState;
  run: number;
  animate: boolean;
  events: StageEvents;
  onStatus: (status: SceneStatus) => void;
  label: string;
  loading: string;
  fallback: React.ReactNode;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const [status, setStatus] = useState<SceneStatus>('loading');

  const latest = useRef({ events, onStatus, options });
  useEffect(() => {
    latest.current = { events, onStatus, options };
  });

  useImperativeHandle(ref, () => ({
    play: (from) => stage.current?.play(from),
    pause: () => stage.current?.pause(),
    scrub: (t) => stage.current?.scrub(t),
    turn: (az, el) => stage.current?.turn(az, el),
    zoom: (factor) => stage.current?.zoom(factor),
    reset: () => stage.current?.reset(),
  }));

  useEffect(() => {
    let cancelled = false;
    const report = (next: SceneStatus) => {
      setStatus(next);
      latest.current.onStatus(next);
    };
    const start = async () => {
      const probe = document.createElement('canvas');
      if (!probe.getContext('webgl2')) throw new Error('WebGL 2 is not available');
      const { Stage: Scene } = await import('./scene/stage');
      if (cancelled || !canvas.current || !overlay.current) return;
      stage.current = new Scene(
        canvas.current,
        overlay.current,
        latest.current.options,
        {
          onProgress: (t) => latest.current.events.onProgress(t),
          onEnd: () => latest.current.events.onEnd(),
          onPick: (part) => latest.current.events.onPick(part),
          onPlace: (place) => latest.current.events.onPlace(place),
          onLost: () => report('none'),
        },
        prefersStill,
      );
      report('ready');
    };
    start().catch(() => {
      if (!cancelled) report('none');
    });
    return () => {
      cancelled = true;
      stage.current?.dispose();
      stage.current = null;
    };
  }, []);

  const shownOptions = useRef(options);
  useEffect(() => {
    if (status !== 'ready' || shownOptions.current === options) return;
    shownOptions.current = options;
    stage.current?.setOptions(options);
  }, [status, options]);

  const lastRun = useRef(-1);
  useEffect(() => {
    if (status !== 'ready' || !stage.current) return;
    const fresh = lastRun.current !== run;
    lastRun.current = run;
    stage.current.show(state, state.active && fresh ? 0 : undefined);
    if (state.active && fresh && animate) stage.current.play(0);
  }, [status, state, run, animate]);

  if (status === 'none') return <div className="b3d-fallback">{fallback}</div>;

  return (
    <div className={className} data-status={status}>
      <canvas ref={canvas} role="img" aria-label={label} />
      <div ref={overlay} className="b3d-labels" aria-hidden="true" />
      {status === 'loading' && loading ? (
        <p className="b3d-loading" role="status">
          {loading}
        </p>
      ) : null}
    </div>
  );
}

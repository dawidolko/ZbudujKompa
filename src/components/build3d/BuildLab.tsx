/* BuildLab: The 3D assembly page at work: the scene, its controls and the three ways to use it. All state lives
   here as plain values (which step, which parts are in, what is picked); the scene only draws them. That is why
   every mode also works when there is no scene at all.
   run: Counts the times a step has to start moving. Going to a step, replaying it and placing a part in practice
   all raise it.
   auto: Plays the steps one after another. The pause between two of them grows with the length of the text, so
   there is time to read it.
   The slider is written to directly while a part moves, because sixty renders a second would cost more than the
   scene itself.
   opener: The latest `openStep`, so the listeners are set up once and the address is read once.
   loadSaved: The build kept by the configurator. It needs the parts catalogue, so that is fetched only here.
   diagrams: The site's own drawings, rendered on the server and shown in place of the scene without WebGL.
   PracticeAnswer, InfoAnswer: They stand right under the scene, which stays in sight on a phone, so the answer to
   a tap further down the list is never off the screen.
   bringUnderScene: On a narrow screen, moves the next list to just below the scene.
   playerInView: Marks the document while any part of the player is on the screen, so the page's styles can move
   the floating buttons out of the way of its controls.
   full: The player over the whole screen, words included. The browser's own full screen is asked for as well; where
   it does not exist (iPhone) the player still covers the page, and Escape or the button brings it back.
   strip: On a phone the fifteen steps are wider than the screen, so the row moves by itself to the current one.
   Announcements: One polite region says what changed: the step, or the answer in practice mode. */
'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRightIcon,
  ChevronDownIcon,
  CollapseIcon,
  FrameIcon,
  MinusIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  TurnLeftIcon,
  TurnRightIcon,
  ViewIcon,
} from '@/components/ui/Icon';
import { build3dTexts, type Build3dTexts } from '@/i18n/build3d';
import { localePath, type Locale } from '@/i18n/config';
import { partInfo, type InfoId } from '@/lib/build3d/info';
import {
  defaultOptions,
  formFactors,
  parseQuery,
  radiatorSizes,
  socketKinds,
  type BuildOptions,
  type RadiatorSize,
  type SocketKind,
} from '@/lib/build3d/options';
import {
  PRACTICE_STORAGE_KEY,
  checkMove,
  correctPlace,
  needsFor,
  parseRecord,
  partNames,
  partsFor,
  placesFor,
  score,
  updateRecord,
  type Attempt,
  type PartId,
  type PlaceId,
  type PracticeRecord,
} from '@/lib/build3d/practice';
import { buildSteps, type DiagramId, type StepId } from '@/lib/build3d/steps';
import type { PartCategory } from '@/lib/parts';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { SceneCanvas, prefersStill, type SceneHandle, type SceneStatus } from './SceneCanvas';
import { STEP_EVENT } from './ShowInScene';
import { StepFacts } from './StepFacts';
import type { StageState } from './scene/stage';

type Mode = 'guide' | 'practice' | 'free';

type Feedback = { tone: 'ok' | 'wrong' | 'hint'; title: string; text: string };

const button =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xs px-4 text-sm font-bold ' +
  'transition-colors focus-ring disabled:pointer-events-none disabled:opacity-45';
const primary = 'btn-pin bg-accent text-text-on-brand hover:bg-accent-hover';
const secondary =
  'btn-pin border border-border-strong bg-surface text-text-primary hover:border-border-brand hover:text-text-brand';
const quiet = 'px-3 text-text-secondary hover:bg-bg-muted hover:text-text-primary';

const stepColour: Record<StepId, PartCategory> = {
  cpu: 'cpu',
  ram: 'ram',
  m2: 'storage',
  paste: 'cpu',
  cooler: 'cooler',
  case: 'case',
  motherboard: 'motherboard',
  'front-panel': 'case',
  psu: 'psu',
  ssd: 'storage',
  atx24: 'psu',
  eps: 'psu',
  gpu: 'gpu',
  'gpu-power': 'psu',
  check: 'gpu',
};

export function BuildLab({
  locale,
  diagrams,
}: {
  locale: Locale;
  diagrams: Record<DiagramId, React.ReactNode>;
}) {
  const texts = build3dTexts(locale);
  const scene = useRef<SceneHandle>(null);
  const slider = useRef<HTMLInputElement>(null);

  const [status, setStatus] = useState<SceneStatus>('loading');
  const [mode, setMode] = useState<Mode>('guide');
  const [options, setOptions] = useState<BuildOptions>(defaultOptions);
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0);
  const [animate, setAnimate] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [shown, setShown] = useState(false);
  const [auto, setAuto] = useState(false);
  const [said, setSaid] = useState('');

  const steps = useMemo(() => buildSteps(options), [options]);
  const step = steps[Math.min(index, steps.length - 1)]!;

  const [done, setDone] = useState<ReadonlySet<StepId>>(new Set());
  const [placed, setPlaced] = useState<PartId | null>(null);
  const [picked, setPicked] = useState<PartId | null>(null);
  const [pointed, setPointed] = useState<PlaceId | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [record, setRecord] = useState<PracticeRecord | null>(null);

  const [explode, setExplode] = useState(false);
  const [info, setInfo] = useState<InfoId | null>(null);

  const parts = useMemo(() => partsFor(options), [options]);
  const places = useMemo(() => placesFor(options), [options]);
  const complete = parts.every((part) => done.has(part));

  const goTo = useCallback(
    (next: number, move = true, list = steps) => {
      const target = Math.max(0, Math.min(list.length - 1, next));
      setIndex(target);
      setAnimate(move);
      setPlaying(move && status !== 'none');
      setShown(false);
      setRun((value) => value + 1);
      setSaid(`${texts.play.stepOf(target + 1, list.length)}. ${list[target]!.title[locale]}`);
    },
    [steps, status, texts, locale],
  );

  const openStep = useCallback(
    (id: string, list = steps) => {
      const target = list.findIndex((item) => item.id === id);
      if (target < 0) return;
      setMode('guide');
      setAuto(false);
      goTo(target, true, list);
    },
    [steps, goTo],
  );

  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const { dataset } = document.documentElement;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) dataset.playerInView = '';
      else delete dataset.playerInView;
    });
    observer.observe(root.current!);
    return () => {
      observer.disconnect();
      delete dataset.playerInView;
    };
  }, []);

  const strip = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = strip.current;
    const pad = list?.children[index] as HTMLElement | undefined;
    if (list && pad) list.scrollLeft = pad.offsetLeft - (list.clientWidth - pad.offsetWidth) / 2;
  }, [index, mode]);

  const [full, setFull] = useState(false);
  const toggleFull = async () => {
    if (full) {
      if (document.fullscreenElement) await document.exitFullscreen();
      setFull(false);
      return;
    }
    setFull(true);
    await root.current?.requestFullscreen?.().catch(() => {});
  };
  useEffect(() => {
    if (!full) return;
    const { dataset } = document.documentElement;
    dataset.playerFull = '';
    const left = () => {
      if (!document.fullscreenElement) setFull(false);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFull(false);
    };
    document.addEventListener('fullscreenchange', left);
    window.addEventListener('keydown', key);
    return () => {
      delete dataset.playerFull;
      document.removeEventListener('fullscreenchange', left);
      window.removeEventListener('keydown', key);
    };
  }, [full]);

  const opener = useRef(openStep);
  useEffect(() => {
    opener.current = openStep;
  });

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      try {
        setRecord(parseRecord(localStorage.getItem(PRACTICE_STORAGE_KEY)));
      } catch {
        setRecord(null);
      }
      const query = parseQuery(window.location.search);
      const saved = query.savedBuild ? await loadSaved() : null;
      if (saved) setOptions(saved);
      if (query.step) opener.current(query.step, saved ? buildSteps(saved) : undefined);
    });
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const listen = (event: Event) => opener.current((event as CustomEvent<StepId>).detail);
    window.addEventListener(STEP_EVENT, listen);
    return () => window.removeEventListener(STEP_EVENT, listen);
  }, []);

  useEffect(() => {
    if (!auto || playing || mode !== 'guide') return;
    if (index >= steps.length - 1) {
      const timer = window.setTimeout(() => setAuto(false), 0);
      return () => window.clearTimeout(timer);
    }
    const length = step.where[locale].length + step.how[locale].length + step.done[locale].length;
    const timer = window.setTimeout(() => goTo(index + 1), 2500 + length * 38);
    return () => window.clearTimeout(timer);
  }, [auto, playing, mode, index, steps.length, step, locale, goTo]);

  const view = useMemo<StageState>(() => {
    if (mode === 'guide') {
      const before = Object.fromEntries(steps.slice(0, index).map((item) => [item.id, 1]));
      return {
        done: before,
        active: step.id,
        caseReady: false,
        explode: 0,
        markers: step.id === 'check' ? [] : [correctPlace[step.id]],
        view: step.id,
        callouts: step.callouts.map(({ anchor, text }) => ({ anchor, text: text[locale] })),
      };
    }
    if (mode === 'practice') {
      const inPlace = Object.fromEntries([...done].map((id) => [id, 1]));
      const open = places
        .map((item) => item.id)
        .filter((id) => {
          const owners = parts.filter((part) => correctPlace[part] === id);
          return owners.length === 0 || owners.some((part) => !done.has(part));
        });
      return {
        done: inPlace,
        active: placed,
        caseReady: true,
        explode: 0,
        markers: pointed ? [pointed] : picked ? open : [],
        view: placed ?? (done.has('motherboard') || complete ? 'finished' : 'overview'),
        callouts: [],
      };
    }
    return {
      done: Object.fromEntries(steps.map((item) => [item.id, 1])),
      active: null,
      caseReady: true,
      explode: explode ? 1 : 0,
      markers: info && !explode ? partInfo.find((item) => item.id === info)!.markers : [],
      view: 'finished',
      callouts: [],
    };
  }, [
    mode,
    steps,
    index,
    step,
    locale,
    done,
    placed,
    picked,
    pointed,
    parts,
    places,
    complete,
    explode,
    info,
  ]);

  const answer = useCallback(
    (part: PartId | null, target: PlaceId) => {
      setPointed(null);
      if (!part) {
        setFeedback({ tone: 'hint', title: '', text: texts.practice.pickPart });
        return;
      }
      const result = checkMove(part, target, done, options);
      const next = [...attempts, { part, ok: result.ok }];
      setAttempts(next);
      if (!result.ok) {
        setFeedback({
          tone: 'wrong',
          title: result.reason === 'place' ? texts.practice.wrongPlace : texts.practice.tooEarly,
          text: result.message[locale],
        });
        return;
      }
      const inPlace = new Set(done).add(part);
      setDone(inPlace);
      setPlaced(part);
      setPicked(null);
      setAnimate(true);
      setRun((value) => value + 1);
      setFeedback({
        tone: 'ok',
        title: texts.practice.correct,
        text: buildSteps(options).find((item) => item.id === part)!.done[locale],
      });
      bringUnderScene('cwiczenie-tytul');
      if (parts.every((item) => inPlace.has(item))) {
        const updated = updateRecord(record, score(next).firstTry, parts.length);
        setRecord(updated);
        try {
          localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(updated));
        } catch {
          return;
        }
      }
    },
    [attempts, done, options, parts, record, texts, locale],
  );

  const restartPractice = () => {
    setDone(new Set());
    setPlaced(null);
    setPicked(null);
    setPointed(null);
    setAttempts([]);
    setFeedback(null);
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setAuto(false);
    setPlaying(false);
    setPointed(null);
    setPlaced(null);
    setAnimate(false);
    setExplode(false);
    setRun((value) => value + 1);
  };

  const changeOptions = (next: BuildOptions) => {
    setOptions(next);
    setAuto(false);
    setPlaying(false);
    setIndex((current) => {
      const id = steps[current]?.id;
      return Math.max(
        0,
        buildSteps(next).findIndex((item) => item.id === id),
      );
    });
    setAnimate(false);
    setRun((value) => value + 1);
    restartPractice();
  };

  const events = {
    onProgress: (t: number) => {
      if (slider.current) slider.current.value = String(Math.round(t * 100));
    },
    onEnd: () => {
      setPlaying(false);
      setShown(true);
    },
    onPick: (part: string | null) => {
      if (mode === 'free') setInfo(infoFor(part));
      if (mode === 'practice' && picked) {
        setFeedback({
          tone: 'hint',
          title: '',
          text: texts.practice.pickPlace(partNames[picked][locale]),
        });
      }
    },
    onPlace: (target: PlaceId) => {
      if (mode === 'practice') answer(picked, target);
    },
  };

  const replay = () => {
    if (playing) {
      scene.current?.pause();
      setPlaying(false);
      return;
    }
    if (shown) {
      setAnimate(true);
      setShown(false);
      setPlaying(true);
      setRun((value) => value + 1);
      return;
    }
    setPlaying(true);
    scene.current?.play();
  };

  const has3d = status !== 'none';
  const diagram = diagrams[mode === 'guide' ? step.diagram : 'board'];
  const label =
    mode === 'guide'
      ? texts.stage.label(step.title[locale])
      : mode === 'practice'
        ? texts.stage.practiceLabel
        : texts.stage.freeLabel;

  return (
    <div
      ref={root}
      id="scena"
      className="b3d scroll-mt-20"
      data-status={status}
      data-mode={mode}
      data-full={full || undefined}
    >
      <div className="b3d-top">
        <div role="group" aria-label={texts.modes} className="b3d-modes">
          {(['guide', 'practice', 'free'] as const).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={mode === item}
              onClick={() => switchMode(item)}
              className="focus-ring-inset"
            >
              {texts.mode[item]}
            </button>
          ))}
        </div>
        <Settings
          locale={locale}
          texts={texts}
          options={options}
          onChange={changeOptions}
          onLoad={async () => {
            const saved = await loadSaved();
            if (saved) changeOptions(saved);
            return Boolean(saved);
          }}
        />
      </div>

      <div className="b3d-stage mask">
        {mode === 'guide' ? (
          <nav aria-label={texts.play.steps} className="b3d-steps">
            <ol ref={strip}>
              {steps.map((item, position) => (
                <li
                  key={item.id}
                  data-part={stepColour[item.id]}
                  data-done={position < index || undefined}
                >
                  <button
                    type="button"
                    aria-label={texts.play.jump(position + 1, item.title[locale])}
                    title={item.title[locale]}
                    aria-current={position === index ? 'step' : undefined}
                    onClick={() => {
                      setAuto(false);
                      goTo(position);
                    }}
                    className="focus-ring-inset"
                  >
                    {position + 1}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}
        <div className="b3d-view">
          <SceneCanvas
            ref={scene}
            options={options}
            state={view}
            run={run}
            animate={animate}
            events={{ ...events, onLost: () => setStatus('none') }}
            onStatus={(next) => {
              setStatus(next);
              if (next === 'none') setPlaying(false);
            }}
            label={label}
            loading={texts.stage.loading}
            fallback={
              <>
                <p className="b3d-note" role="status">
                  <strong>{texts.stage.fallbackTitle}.</strong> {texts.stage.fallback}
                </p>
                {diagram}
              </>
            }
          />
          {has3d ? (
            <button
              type="button"
              className="b3d-full focus-ring"
              aria-pressed={full}
              onClick={toggleFull}
            >
              {full ? <CollapseIcon /> : <FrameIcon />}
              {full ? texts.view.leaveFull : texts.view.full}
            </button>
          ) : null}
          {has3d ? <CameraBar texts={texts} scene={scene} disabled={status !== 'ready'} /> : null}
        </div>
        {mode === 'guide' ? (
          <div className="b3d-transport">
            {has3d ? (
              <input
                ref={slider}
                key={`${mode}-${run}`}
                type="range"
                min={0}
                max={100}
                defaultValue={0}
                aria-label={texts.play.scrub}
                title={texts.play.scrub}
                className="b3d-range focus-ring"
                disabled={status !== 'ready'}
                onInput={(event) => {
                  const t = Number(event.currentTarget.value) / 100;
                  setAuto(false);
                  setPlaying(false);
                  setShown(t >= 1);
                  scene.current?.scrub(t);
                }}
              />
            ) : null}
            <div className="b3d-moves">
              <button
                type="button"
                className={cn(button, secondary, 'flex-1 sm:flex-none')}
                onClick={() => {
                  setAuto(false);
                  goTo(index - 1);
                }}
                disabled={index === 0}
              >
                <ArrowRightIcon className="size-4 rotate-180" />
                {texts.play.back}
              </button>
              <button
                type="button"
                className={cn(button, primary, 'flex-1 sm:flex-none')}
                onClick={() => {
                  setAuto(false);
                  goTo(index + 1);
                }}
                disabled={index === steps.length - 1}
              >
                {texts.play.next}
                <ArrowRightIcon className="size-4" />
              </button>
            </div>
            {has3d ? (
              <button
                type="button"
                className={cn(button, secondary, 'sm:min-w-44')}
                onClick={replay}
                disabled={status !== 'ready'}
              >
                {playing ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
                {playing ? texts.play.pause : shown ? texts.play.again : texts.play.play}
              </button>
            ) : null}
            <div className="b3d-moves b3d-whole">
              <button
                type="button"
                className={cn(button, quiet)}
                onClick={() => {
                  if (auto) {
                    setAuto(false);
                    return;
                  }
                  setAuto(true);
                  goTo(index === steps.length - 1 ? 0 : index);
                }}
              >
                {auto ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
                {auto ? texts.play.autoStop : texts.play.auto}
              </button>
              <button
                type="button"
                className={cn(button, quiet)}
                disabled={index === 0}
                onClick={() => {
                  setAuto(false);
                  goTo(0, false);
                }}
              >
                {texts.play.restart}
              </button>
            </div>
          </div>
        ) : null}
        {mode === 'practice' ? (
          <PracticeAnswer
            texts={texts}
            feedback={feedback}
            attempts={attempts}
            total={parts.length}
            complete={complete}
          />
        ) : null}
        {mode === 'free' ? <InfoAnswer locale={locale} texts={texts} info={info} /> : null}
      </div>

      <div className="b3d-panel">
        {mode === 'guide' ? (
          <section aria-labelledby="krok-tytul">
            <p className="spec-label">{texts.play.stepOf(index + 1, steps.length)}</p>
            <h2
              id="krok-tytul"
              className="font-display mt-1 text-xl font-semibold text-text-primary md:text-2xl"
            >
              {step.title[locale]}
            </h2>
            <StepFacts step={step} locale={locale} texts={texts} />
            {index === steps.length - 1 ? (
              <div className="mt-5 border-t border-border-default pt-4">
                <p className="text-sm text-text-secondary">{texts.play.finished}</p>
                <button
                  type="button"
                  className={cn(button, primary, 'mt-3')}
                  onClick={() => switchMode('practice')}
                >
                  {texts.play.toPractice}
                </button>
              </div>
            ) : null}
          </section>
        ) : null}

        {mode === 'practice' ? (
          <Practice
            locale={locale}
            texts={texts}
            parts={parts}
            places={places}
            options={options}
            done={done}
            picked={picked}
            attempts={attempts}
            record={record}
            complete={complete}
            onPart={(part) => {
              setPicked(part);
              setPlaced(null);
              setFeedback({
                tone: 'hint',
                title: '',
                text: texts.practice.pickPlace(partNames[part][locale]),
              });
              bringUnderScene('cwiczenie-miejsca');
            }}
            onPlace={(target) => answer(picked, target)}
            onPoint={setPointed}
            onHint={() => {
              const next = parts.find(
                (part) =>
                  !done.has(part) && needsFor(part, options).every((need) => done.has(need.part)),
              );
              if (next) {
                setFeedback({
                  tone: 'hint',
                  title: '',
                  text: texts.practice.hintText(partNames[next][locale]),
                });
              }
            }}
            onRestart={restartPractice}
          />
        ) : null}

        {mode === 'free' ? (
          <Free
            locale={locale}
            texts={texts}
            info={info}
            explode={explode}
            canExplode={status === 'ready'}
            onInfo={setInfo}
            onExplode={() => setExplode((value) => !value)}
          />
        ) : null}
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {mode === 'guide' ? said : ''}
      </p>
    </div>
  );
}

async function loadSaved(): Promise<BuildOptions | null> {
  try {
    const { savedOptions } = await import('@/lib/build3d/from-build');
    return savedOptions();
  } catch {
    return null;
  }
}

function infoFor(part: string | null): InfoId | null {
  return partInfo.find((item) => item.id === part)?.id ?? null;
}

function CameraBar({
  texts,
  scene,
  disabled,
}: {
  texts: Build3dTexts;
  scene: React.RefObject<SceneHandle | null>;
  disabled: boolean;
}) {
  const buttons = [
    { id: 'left', icon: <TurnLeftIcon />, act: () => scene.current?.turn(-0.4, 0) },
    { id: 'right', icon: <TurnRightIcon />, act: () => scene.current?.turn(0.4, 0) },
    {
      id: 'up',
      icon: <ChevronDownIcon className="rotate-180" />,
      act: () => scene.current?.turn(0, 0.22),
    },
    { id: 'down', icon: <ChevronDownIcon />, act: () => scene.current?.turn(0, -0.22) },
    { id: 'in', icon: <PlusIcon />, act: () => scene.current?.zoom(0.8) },
    { id: 'out', icon: <MinusIcon />, act: () => scene.current?.zoom(1.25) },
    { id: 'reset', icon: <ViewIcon />, act: () => scene.current?.reset() },
  ] as const;

  return (
    <div className="b3d-camera">
      <div role="group" aria-label={texts.view.group} className="flex">
        {buttons.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-label={texts.view[item.id]}
            title={texts.view[item.id]}
            onClick={item.act}
            disabled={disabled}
            className="focus-ring-inset"
          >
            {item.icon}
          </button>
        ))}
      </div>
      <p className="b3d-hint">
        <span className="b3d-hint-touch">{texts.stage.hintTouch}</span>
        <span className="b3d-hint-mouse">{texts.stage.hintMouse}</span>
      </p>
    </div>
  );
}

function Settings({
  locale,
  texts,
  options,
  onChange,
  onLoad,
}: {
  locale: Locale;
  texts: Build3dTexts;
  options: BuildOptions;
  onChange: (options: BuildOptions) => void;
  onLoad: () => Promise<boolean>;
}) {
  const [loaded, setLoaded] = useState<boolean | null>(null);

  return (
    <details className="b3d-settings">
      <summary className="focus-ring">
        {texts.settings.title}
        <span className="spec-label">
          {options.formFactor}, {texts.settings.socketShort[options.socket]},{' '}
          {options.cooler === 'air'
            ? texts.settings.air
            : `${texts.settings.aio}, ${options.radiatorSize} mm`}
        </span>
        <ChevronDownIcon className="size-4" />
      </summary>
      <div className="b3d-settings-body" data-aio={options.cooler === 'aio' || undefined}>
        <Choice
          label={texts.settings.board}
          value={options.formFactor}
          options={formFactors.map((value) => ({ value, label: value }))}
          onChange={(value) =>
            onChange({ ...options, formFactor: value as BuildOptions['formFactor'] })
          }
        />
        <Choice
          label={texts.settings.socket}
          value={options.socket}
          options={socketKinds.map((value) => ({ value, label: texts.settings.sockets[value] }))}
          onChange={(value) => onChange({ ...options, socket: value as SocketKind })}
        />
        <Choice
          label={texts.settings.cooling}
          value={options.cooler}
          options={[
            { value: 'air', label: texts.settings.air },
            { value: 'aio', label: texts.settings.aio },
          ]}
          onChange={(value) => onChange({ ...options, cooler: value as BuildOptions['cooler'] })}
        />
        {options.cooler === 'aio' ? (
          <Choice
            label={texts.settings.radiator}
            value={String(options.radiatorSize)}
            options={radiatorSizes.map((size) => ({ value: String(size), label: `${size} mm` }))}
            onChange={(value) =>
              onChange({ ...options, radiatorSize: Number(value) as RadiatorSize })
            }
          />
        ) : null}
        <button
          type="button"
          className={cn(button, secondary, 'self-end')}
          onClick={async () => setLoaded(await onLoad())}
        >
          {texts.settings.load}
        </button>
        <p role="status" className="col-span-full text-sm text-text-secondary empty:hidden">
          {loaded === null ? null : loaded ? (
            texts.settings.loaded
          ) : (
            <>
              {texts.settings.nothing}{' '}
              <Link
                href={localePath(locale, '/konfigurator')}
                className="font-semibold text-text-brand underline underline-offset-2 focus-ring"
              >
                {texts.settings.configurator}
              </Link>
            </>
          )}
        </p>
        <p className="col-span-full text-xs leading-relaxed text-text-muted">
          {texts.settings.note}
        </p>
      </div>
    </details>
  );
}

function Choice({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-sm font-semibold text-text-primary">
      {label}
      <span className="relative mt-1.5 block">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-full appearance-none rounded-xs border border-border-strong bg-bg-base pr-10 pl-3 text-sm font-normal text-text-primary focus-ring"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2" />
      </span>
    </label>
  );
}

function Practice({
  locale,
  texts,
  parts,
  places,
  options,
  done,
  picked,
  attempts,
  record,
  complete,
  onPart,
  onPlace,
  onPoint,
  onHint,
  onRestart,
}: {
  locale: Locale;
  texts: Build3dTexts;
  parts: PartId[];
  places: ReturnType<typeof placesFor>;
  options: BuildOptions;
  done: ReadonlySet<StepId>;
  picked: PartId | null;
  attempts: Attempt[];
  record: PracticeRecord | null;
  complete: boolean;
  onPart: (part: PartId) => void;
  onPlace: (place: PlaceId) => void;
  onPoint: (place: PlaceId | null) => void;
  onHint: () => void;
  onRestart: () => void;
}) {
  const { mistakes } = score(attempts);
  const shuffled = useMemo(
    () =>
      [...partsFor(options)].sort((a, b) =>
        partNames[a][locale].localeCompare(partNames[b][locale], locale),
      ),
    [options, locale],
  );

  return (
    <section aria-labelledby="cwiczenie-tytul">
      <h2
        id="cwiczenie-tytul"
        className="font-display text-xl font-semibold text-text-primary md:text-2xl"
      >
        {complete ? texts.practice.finishedTitle : texts.practice.title}
      </h2>
      {complete ? null : <p className="mt-2 text-sm text-text-secondary">{texts.practice.lead}</p>}
      <p className="spec-label mt-3 flex flex-wrap gap-x-4">
        <span>
          {texts.practice.progress(parts.filter((part) => done.has(part)).length, parts.length)}
        </span>
        <span>{texts.practice.mistakes(mistakes)}</span>
      </p>

      {complete ? (
        <button type="button" className={cn(button, primary, 'mt-4')} onClick={onRestart}>
          {texts.practice.again}
        </button>
      ) : (
        <>
          <h3 id="cwiczenie-czesci" className="mt-4 h-sans text-base text-text-primary">
            {texts.practice.parts}
          </h3>
          <ul aria-labelledby="cwiczenie-czesci" className="b3d-choices">
            {shuffled.map((part) => (
              <li key={part}>
                <button
                  type="button"
                  aria-pressed={picked === part}
                  disabled={done.has(part)}
                  onClick={() => onPart(part)}
                  className="focus-ring"
                >
                  {partNames[part][locale]}
                  {done.has(part) ? (
                    <span className="sr-only">, {texts.practice.placed}</span>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
          <h3 id="cwiczenie-miejsca" className="mt-4 h-sans text-base text-text-primary">
            {texts.practice.places}
          </h3>
          <ul aria-labelledby="cwiczenie-miejsca" className="b3d-choices">
            {places.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onPlace(item.id)}
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') onPoint(item.id);
                  }}
                  onPointerLeave={() => onPoint(null)}
                  onFocus={(event) => {
                    if (event.currentTarget.matches(':focus-visible')) onPoint(item.id);
                  }}
                  onBlur={() => onPoint(null)}
                  className="focus-ring"
                >
                  {item.label[locale]}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={cn(button, secondary)} onClick={onHint}>
              {texts.practice.hint}
            </button>
            {attempts.length > 0 ? (
              <button type="button" className={cn(button, secondary)} onClick={onRestart}>
                {texts.practice.again}
              </button>
            ) : null}
          </div>
        </>
      )}
      {record ? (
        <p className="mt-4 text-xs leading-relaxed text-text-muted">
          {texts.practice.best(record.best, record.total, record.runs)}
        </p>
      ) : null}
    </section>
  );
}

function PracticeAnswer({
  texts,
  feedback,
  attempts,
  total,
  complete,
}: {
  texts: Build3dTexts;
  feedback: Feedback | null;
  attempts: Attempt[];
  total: number;
  complete: boolean;
}) {
  const { firstTry } = score(attempts);

  return (
    <div
      role="status"
      aria-live="polite"
      className="b3d-answer"
      data-tone={complete ? 'ok' : (feedback?.tone ?? 'hint')}
    >
      {complete ? (
        <p>
          <strong>{texts.practice.finishedTitle}. </strong>
          {firstTry === total
            ? texts.practice.finishedClean
            : texts.practice.finished(firstTry, total)}
        </p>
      ) : feedback ? (
        <p>
          {feedback.title ? <strong>{feedback.title}. </strong> : null}
          {feedback.text}
        </p>
      ) : (
        <p>{texts.practice.pickPart}</p>
      )}
    </div>
  );
}

function InfoAnswer({
  locale,
  texts,
  info,
}: {
  locale: Locale;
  texts: Build3dTexts;
  info: InfoId | null;
}) {
  const part = partInfo.find((item) => item.id === info);

  return (
    <div role="status" aria-live="polite" className="b3d-answer" data-tone={part ? 'info' : 'hint'}>
      {part ? (
        <p>
          <strong>{part.name[locale]}. </strong>
          {part.what[locale]}{' '}
          <Link
            href={`${localePath(locale, part.href)}${part.hash ? `#${part.hash}` : ''}`}
            className="font-semibold text-text-brand underline underline-offset-2 focus-ring"
          >
            {part.link[locale]}
          </Link>
        </p>
      ) : (
        <p>{texts.free.none}</p>
      )}
    </div>
  );
}

function bringUnderScene(id: string) {
  const heading = document.getElementById(id);
  const stage = document.querySelector<HTMLElement>('.b3d-stage');
  if (!heading || !stage || matchMedia('(width >= 64rem)').matches) return;
  const header = 56;
  const covered = getComputedStyle(stage).position === 'sticky' ? stage.offsetHeight : 0;
  window.scrollBy({
    top: heading.getBoundingClientRect().top - header - covered - 12,
    behavior: prefersStill() ? 'auto' : 'smooth',
  });
}

function Free({
  locale,
  texts,
  info,
  explode,
  canExplode,
  onInfo,
  onExplode,
}: {
  locale: Locale;
  texts: Build3dTexts;
  info: InfoId | null;
  explode: boolean;
  canExplode: boolean;
  onInfo: (id: InfoId) => void;
  onExplode: () => void;
}) {
  return (
    <section aria-labelledby="widok-tytul">
      <h2
        id="widok-tytul"
        className="font-display text-xl font-semibold text-text-primary md:text-2xl"
      >
        {texts.free.title}
      </h2>
      <p className="mt-2 text-sm text-text-secondary">{texts.free.lead}</p>
      {canExplode ? (
        <button type="button" className={cn(button, primary, 'mt-4')} onClick={onExplode}>
          {explode ? texts.free.collapse : texts.free.explode}
        </button>
      ) : null}

      <h3 id="widok-czesci" className="mt-4 h-sans text-base text-text-primary">
        {texts.free.parts}
      </h3>
      <ul aria-labelledby="widok-czesci" className="b3d-choices">
        {partInfo.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              aria-pressed={info === item.id}
              onClick={() => onInfo(item.id)}
              className="focus-ring"
            >
              {item.name[locale]}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* Stage: The canvas. It draws only when something changed, stops when the tab is hidden or the canvas has left
   the screen, and caps the pixel ratio, so an idle page costs nothing and a middling phone keeps up.
   Turning: A mouse drags freely. A finger turns the scene sideways only, because up and down belong to the page;
   two fingers zoom and tilt. The wheel zooms only together with Ctrl or the pinch gesture, for the same reason.
   show: Sets what is on the stage. The camera moves to the new view, unless motion is reduced. Without `t` a
   movement that is under way goes on.
   play, pause, scrub: The movement of the active step, from 0 to 1.
   callouts: Labels are plain elements over the canvas, moved after each frame. They are decoration for the
   text beside the scene and hidden from assistive technology by their container.
   spinning: In the last step the fans turn for as long as the step plays.
   stand: A build on show, on the home page and in the configurator. With `intro` it comes apart and goes back
   together once, in under five seconds, and then rests. Its fans turn while a mouse is over it. */
import {
  DirectionalLight,
  Group,
  HemisphereLight,
  MathUtils,
  NeutralToneMapping,
  PCFShadowMap,
  PMREMGenerator,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { BuildOptions } from '@/lib/build3d/options';
import type { PlaceId } from '@/lib/build3d/practice';
import type { StepId } from '@/lib/build3d/steps';
import { Rig, type PickId, type Progress } from './rig';
import { viewFor, type View, type ViewId } from './views';

export type { PickId };

export type StageState = {
  done: Progress;
  active: StepId | null;
  caseReady: boolean;
  explode: number;
  markers: PlaceId[];
  view: ViewId;
  callouts: { anchor: string; text: string }[];
  stand?: { board: boolean; chassis: boolean; intro: boolean };
};

export type StageEvents = {
  onProgress: (t: number) => void;
  onEnd: () => void;
  onPick: (part: PickId | null) => void;
  onPlace: (place: PlaceId) => void;
  onLost: () => void;
};

const FOV = 28;
const INTRO = 4600;
const durations: Partial<Record<StepId, number>> = {
  case: 5200,
  motherboard: 5600,
  gpu: 5600,
  cooler: 5200,
  psu: 4800,
  ssd: 5200,
  m2: 5000,
  check: 4200,
};

export class Stage {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 1, 600);
  private readonly key: DirectionalLight;
  private rig: Rig;
  private state: StageState | null = null;
  private t = 1;
  private playing = false;
  private frame = 0;
  private last = 0;
  private dirty = true;
  private posed = false;
  private onScreen = true;
  private explode = 0;
  private spinAngle = 0;
  private intro = 1;
  private introduced = false;
  private hovered = false;
  private view: View = { target: new Vector3(), az: 0, el: 0.4, r: 20 };
  private goal: View = { target: new Vector3(), az: 0, el: 0.4, r: 20 };
  private labels: { element: HTMLSpanElement; anchor: string }[] = [];
  private pointers = new Map<number, Vector2>();
  private moved = 0;
  private pinch = 0;
  private readonly observers: { disconnect: () => void }[] = [];
  private readonly off: (() => void)[] = [];

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly overlay: HTMLElement,
    options: BuildOptions,
    private readonly events: StageEvents,
    private readonly reduced: () => boolean,
  ) {
    const coarse = matchMedia('(pointer: coarse)').matches;
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
    });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.75 : 2));
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;

    const generator = new PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.scene.environment = generator.fromScene(room, 0.03).texture;
    this.scene.environmentIntensity = 0.62;
    room.dispose();
    generator.dispose();

    this.scene.add(new HemisphereLight('#fafaff', '#6a6a7c', 0.75));
    this.key = new DirectionalLight('#fff4e4', 2.5);
    this.key.castShadow = true;
    this.key.shadow.mapSize.setScalar(coarse ? 1024 : 2048);
    this.key.shadow.bias = -0.0006;
    this.key.shadow.normalBias = 0.05;
    this.key.shadow.radius = 4;
    this.scene.add(this.key, this.key.target);
    const rim = new DirectionalLight('#cfe6ff', 0.7);
    rim.position.set(-60, 40, 30);
    this.scene.add(rim);

    this.rig = new Rig(options);
    this.scene.add(this.rig.root);

    const size = new ResizeObserver(() => this.resize());
    size.observe(canvas.parentElement!);
    const seen = new IntersectionObserver(([entry]) => {
      this.onScreen = Boolean(entry?.isIntersecting);
      this.wake();
    });
    seen.observe(canvas);
    this.observers.push(size, seen);
    this.listen();
    this.resize();
  }

  setOptions(options: BuildOptions) {
    this.scene.remove(this.rig.root);
    this.rig.dispose();
    this.rig = new Rig(options);
    this.scene.add(this.rig.root);
    if (this.state) this.show(this.state, this.t);
  }

  show(state: StageState, t?: number) {
    const sameView = this.state?.view === state.view;
    this.state = state;
    if (t !== undefined) {
      this.t = t;
      this.playing = false;
    }
    this.posed = false;
    this.setLabels(state.callouts);
    const next = viewFor(state.view, this.rig, state.explode);
    if (sameView) {
      this.goal.target.copy(next.target);
      this.goal.r = next.r;
      this.goal.flat = next.flat;
    } else {
      this.goal = next;
      const turn = Math.PI * 2;
      this.view.az =
        next.az + ((((this.view.az - next.az + Math.PI) % turn) + turn) % turn) - Math.PI;
    }
    if (state.stand?.intro && !this.introduced) {
      this.introduced = true;
      this.settle();
      if (!this.reduced()) this.intro = 0;
    }
    if (this.reduced()) this.settle();
    this.wake();
  }

  play(from = this.t >= 1 ? 0 : this.t) {
    this.t = from;
    this.posed = false;
    if (this.reduced()) {
      this.t = 1;
      this.events.onProgress(1);
      this.events.onEnd();
    } else {
      this.playing = true;
    }
    this.wake();
  }

  pause() {
    this.playing = false;
  }

  scrub(t: number) {
    this.playing = false;
    this.t = t;
    this.posed = false;
    this.wake();
  }

  turn(az: number, el: number) {
    this.goal.az += az;
    this.goal.el = MathUtils.clamp(this.goal.el + el, -0.25, 1.45);
    if (this.reduced()) this.settle();
    this.wake();
  }

  zoom(factor: number) {
    this.goal.r = MathUtils.clamp(this.goal.r * factor, 4, 90);
    if (this.reduced()) this.settle();
    this.wake();
  }

  reset() {
    if (this.state) this.goal = viewFor(this.state.view, this.rig, this.state.explode);
    if (this.reduced()) this.settle();
    this.wake();
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.observers.forEach((observer) => observer.disconnect());
    this.off.forEach((stop) => stop());
    this.overlay.replaceChildren();
    this.rig.dispose();
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }

  private settle() {
    this.view = { ...this.goal, target: this.goal.target.clone() };
    this.explode = this.state?.explode ?? 0;
  }

  private resize() {
    const box = this.canvas.parentElement;
    if (!box) return;
    const width = Math.max(1, box.clientWidth);
    const height = Math.max(1, box.clientHeight);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.wake();
  }

  private setLabels(callouts: StageState['callouts']) {
    this.labels = callouts.map(({ anchor, text }) => {
      const element = document.createElement('span');
      element.className = 'b3d-label';
      element.textContent = text;
      return { element, anchor };
    });
    this.overlay.replaceChildren(...this.labels.map((label) => label.element));
  }

  private wake() {
    this.dirty = true;
    if (this.frame || !this.onScreen || document.hidden) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.frame = 0;
    if (!this.onScreen || document.hidden || !this.state) return;
    const delta = Math.min(100, now - this.last);
    this.last = now;
    let ended = false;

    if (this.playing) {
      const length = durations[this.state.active ?? 'cpu'] ?? 3600;
      this.t = Math.min(1, this.t + delta / length);
      this.posed = false;
      if (this.state.active === 'check') {
        this.spinAngle += (delta / 1000) * 9 * Math.sin(Math.PI * this.t);
        this.rig.spin(this.spinAngle);
      }
      this.events.onProgress(this.t);
      if (this.t >= 1) {
        this.playing = false;
        ended = true;
      }
    }

    const target = this.state.explode;
    const turning = this.hovered && Boolean(this.state.stand) && !this.reduced();
    if (this.intro < 1) {
      this.intro = Math.min(1, this.intro + delta / INTRO);
      const out = MathUtils.smoothstep(this.intro, 0, 0.32);
      const back = MathUtils.smoothstep(this.intro, 0.42, 1);
      this.explode = this.intro < 1 ? out * (1 - back) : target;
      const next = viewFor(this.state.view, this.rig, this.explode);
      this.goal.target.copy(next.target);
      this.goal.r = next.r;
      this.posed = false;
    }
    if (this.intro < 1 || turning) {
      this.spinAngle += (delta / 1000) * 9;
      this.rig.spin(this.spinAngle);
    }
    if (this.intro >= 1 && Math.abs(this.explode - target) > 0.001) {
      this.explode = MathUtils.damp(this.explode, target, 5, delta / 1000);
      if (Math.abs(this.explode - target) <= 0.001) this.explode = target;
      this.posed = false;
    }

    const moving = this.follow(delta / 1000);
    if (!this.posed) this.pose();
    this.draw();
    this.dirty = false;
    if (ended) this.events.onEnd();
    if (
      this.playing ||
      this.intro < 1 ||
      turning ||
      moving ||
      !this.posed ||
      this.dirty ||
      this.explode !== target
    ) {
      this.frame ||= requestAnimationFrame(this.tick);
    }
  };

  private follow(seconds: number): boolean {
    const { view, goal } = this;
    const rate = 5;
    view.target.x = MathUtils.damp(view.target.x, goal.target.x, rate, seconds);
    view.target.y = MathUtils.damp(view.target.y, goal.target.y, rate, seconds);
    view.target.z = MathUtils.damp(view.target.z, goal.target.z, rate, seconds);
    view.az = MathUtils.damp(view.az, goal.az, rate * 1.4, seconds);
    view.el = MathUtils.damp(view.el, goal.el, rate * 1.4, seconds);
    view.r = MathUtils.damp(view.r, goal.r, rate, seconds);
    view.flat = MathUtils.damp(view.flat ?? 1, goal.flat ?? 1, rate, seconds);
    const left =
      view.target.distanceTo(goal.target) / 10 +
      Math.abs(view.az - goal.az) +
      Math.abs(view.el - goal.el) +
      Math.abs(view.r - goal.r) / 10 +
      Math.abs(view.flat - (goal.flat ?? 1));
    if (left < 0.002) {
      this.view = { ...goal, target: goal.target.clone() };
      return false;
    }
    return true;
  }

  private pose() {
    const state = this.state!;
    const progress = { ...state.done };
    if (state.active) progress[state.active] = this.t;
    this.rig.apply(progress, state.active, state.caseReady, this.explode);
    if (state.stand) this.rig.present(state.stand.board, state.stand.chassis);
    const finished = this.t >= 0.97 && !this.reduced();
    this.rig.showMarkers(
      state.active && finished ? [] : state.markers,
      state.active ? this.t < 0.3 : state.markers.length < 4,
    );
    this.renderer.shadowMap.needsUpdate = true;
    this.posed = true;
  }

  private draw() {
    const { view, camera, key } = this;
    const distance =
      (view.r / Math.tan(MathUtils.degToRad(FOV / 2))) *
      Math.max(view.flat ?? 1, 1 / camera.aspect);
    camera.position.set(
      view.target.x + Math.sin(view.az) * Math.cos(view.el) * distance,
      view.target.y + Math.sin(view.el) * distance,
      view.target.z + Math.cos(view.az) * Math.cos(view.el) * distance,
    );
    camera.lookAt(view.target);
    camera.updateMatrixWorld();

    const reach = Math.max(18, view.r * 1.9);
    if (
      Math.abs(key.shadow.camera.right - reach) > 0.5 ||
      key.target.position.distanceTo(view.target) > 0.5
    ) {
      key.target.position.copy(view.target);
      key.position.copy(view.target).add(new Vector3(26, 78, 62));
      key.shadow.camera.left = key.shadow.camera.bottom = -reach;
      key.shadow.camera.right = key.shadow.camera.top = reach;
      key.shadow.camera.near = 1;
      key.shadow.camera.far = 240;
      key.shadow.camera.updateProjectionMatrix();
      this.renderer.shadowMap.needsUpdate = true;
    }
    this.renderer.render(this.scene, camera);
    this.placeLabels();
  }

  private placeLabels() {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    const point = new Vector3();
    const taken: { x: number; y: number }[] = [];
    for (const { element, anchor } of this.labels) {
      const world = this.rig.anchor(anchor, point);
      if (!world) {
        element.hidden = true;
        continue;
      }
      world.project(this.camera);
      const x = ((world.x + 1) / 2) * width;
      const y = ((1 - world.y) / 2) * height;
      element.hidden = world.z > 1 || x < 0 || y < 0 || x > width || y > height;
      const half = element.offsetWidth / 2 + 6;
      const left = MathUtils.clamp(x, half, Math.max(half, width - half));
      let lift = 38;
      while (
        taken.some(
          (other) => Math.abs(other.x - left) < half * 2 && Math.abs(other.y - (y - lift)) < 26,
        )
      ) {
        lift += 28;
      }
      if (y - lift < 16) lift = -38;
      taken.push({ x: left, y: y - lift });
      element.style.transform = `translate(${left}px, ${y - lift}px) translate(-50%, -50%)`;
      element.style.setProperty('--pin', `${Math.abs(lift) - 12}px`);
      element.style.setProperty('--shift', `${x - left}px`);
      element.dataset.side = lift < 0 ? 'below' : 'above';
    }
  }

  private listen() {
    const { canvas } = this;
    const on = <K extends keyof HTMLElementEventMap>(
      type: K,
      handler: (event: HTMLElementEventMap[K]) => void,
      options?: AddEventListenerOptions,
    ) => {
      canvas.addEventListener(type, handler, options);
      this.off.push(() => canvas.removeEventListener(type, handler, options));
    };
    on('pointerdown', (event) => {
      this.pointers.set(event.pointerId, new Vector2(event.clientX, event.clientY));
      if (this.pointers.size === 1) this.moved = 0;
      if (event.pointerType === 'mouse') canvas.setPointerCapture(event.pointerId);
      this.pinch = this.spread();
    });
    on('pointermove', (event) => {
      const before = this.pointers.get(event.pointerId);
      if (!before) return;
      const dx = event.clientX - before.x;
      const dy = event.clientY - before.y;
      before.set(event.clientX, event.clientY);
      this.moved += Math.abs(dx) + Math.abs(dy);
      if (this.pointers.size === 2) {
        const spread = this.spread();
        if (this.pinch > 0 && spread > 0) this.zoom(this.pinch / spread);
        this.pinch = spread;
        this.turn(0, dy * 0.003);
        return;
      }
      if (this.moved < 6) return;
      this.turn(-dx * 0.0075, event.pointerType === 'touch' ? 0 : dy * 0.006);
    });
    on('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      this.hovered = true;
      if (this.state?.stand) this.wake();
    });
    on('pointerleave', () => {
      this.hovered = false;
    });
    const end = (event: PointerEvent) => {
      const click = this.pointers.size === 1 && this.moved < 6 && event.type === 'pointerup';
      this.pointers.delete(event.pointerId);
      this.pinch = 0;
      if (click) this.pick(event);
    };
    on('pointerup', end);
    on('pointercancel', end);
    on(
      'wheel',
      (event) => {
        if (!event.ctrlKey && !event.metaKey) return;
        event.preventDefault();
        this.zoom(Math.exp(event.deltaY * 0.004));
      },
      { passive: false },
    );
    const lost = (event: Event) => {
      event.preventDefault();
      this.events.onLost();
    };
    canvas.addEventListener('webglcontextlost', lost);
    this.off.push(() => canvas.removeEventListener('webglcontextlost', lost));
    const visible = () => this.wake();
    document.addEventListener('visibilitychange', visible);
    this.off.push(() => document.removeEventListener('visibilitychange', visible));
  }

  private spread(): number {
    const [a, b] = [...this.pointers.values()];
    return a && b ? a.distanceTo(b) : 0;
  }

  private pick(event: PointerEvent) {
    const box = this.canvas.getBoundingClientRect();
    const pointer = new Vector2(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2,
    );
    const ray = new Raycaster();
    ray.setFromCamera(pointer, this.camera);
    const markers = [...this.rig.markers.values()].filter((marker) => marker.visible);
    const place = ray.intersectObjects(markers, true)[0];
    if (place) {
      const id = ownerOf(place.object, 'place');
      if (id) {
        this.events.onPlace(id as PlaceId);
        return;
      }
    }
    const visible = this.rig.pickable.filter((object) => isShown(object));
    const hit = ray.intersectObjects(visible, true).find((entry) => isShown(entry.object));
    this.events.onPick(hit ? (ownerOf(hit.object, 'part') as PickId | null) : null);
  }
}

function ownerOf(object: Object3D, key: 'part' | 'place'): string | null {
  for (let node: Object3D | null = object; node; node = node.parent) {
    if (node.userData[key]) return node.userData[key] as string;
  }
  return null;
}

function isShown(object: Object3D): boolean {
  for (let node: Object3D | null = object; node; node = node.parent) {
    if (!node.visible) return false;
  }
  return object instanceof Group || object.visible;
}

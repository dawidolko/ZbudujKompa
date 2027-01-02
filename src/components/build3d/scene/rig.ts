/* Rig: Every object of the scene and the one function that poses them. `apply` takes how far each step has got,
   from 0 to 1, and sets every position from that alone. Nothing is remembered between calls, so jumping to a
   step, going back, replaying and showing a finished build are the same operation.
   active: The step on show. Its part is visible from the start, hovering, before it moves.
   caseReady: Practice mode and the free view show the empty case from the start.
   explode: How far the finished build is pulled apart, 0 to 1.
   markers: The copper frames around the places a part can go. The tint inside a frame goes once the part is on
   its way, so it never covers the part.
   present: The build on its stand, without the bench. The board and the case can be left out, because a build
   under way in the configurator may not have them yet.
   emerges: How much of a cable lies behind the tray. Its step starts there, with the plug already in sight. */
import {
  BoxGeometry,
  CatmullRomCurve3,
  Euler,
  Group,
  MathUtils,
  Mesh,
  Quaternion,
  TubeGeometry,
  Vector3,
  type Object3D,
} from 'three';
import type { BuildOptions } from '@/lib/build3d/options';
import type { PartId, PlaceId } from '@/lib/build3d/practice';
import type { StepId } from '@/lib/build3d/steps';
import { buildBoard, cpuFanHeader, keyOffset, type Board } from './board';
import {
  buildBench,
  buildChassis,
  buildStand,
  caseSpace,
  grommetX,
  ioWindow,
  type Chassis,
} from './chassis';
import { Builder, Cable, type Fan } from './kit';
import { BOARD_Z, SLOT_PITCH, layoutFor, type Layout, type Vec3 } from './layout';
import { createMaterials, type Materials } from './materials';
import {
  PSU,
  buildAirCooler,
  buildCpu,
  buildGpu,
  buildM2,
  buildPaste,
  buildPlug,
  buildPsu,
  buildPump,
  buildRadiator,
  buildRam,
  buildSsd,
  radiatorLength,
  screw,
  type AirCooler,
  type Gpu,
} from './parts';

export type Progress = Partial<Record<StepId, number>>;

export type PickId = PartId | 'fans' | 'cables';

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const span = (t: number, a: number, b: number) => ease(MathUtils.clamp((t - a) / (b - a), 0, 1));

const place = (object: Object3D, home: Vec3, offset: Vec3, left: number | Vec3) => {
  const k = typeof left === 'number' ? [left, left, left] : left;
  object.position.set(
    home[0] + offset[0] * k[0]!,
    home[1] + offset[1] * k[1]!,
    home[2] + offset[2] * k[2]!,
  );
};

const emerges = (cable: Cable): number => {
  for (let i = 48; i > 0; i -= 1) {
    if (cable.centre.getPointAt(i / 48).z < 0.6) return i / 48;
  }
  return 0;
};

const pivoted = (content: Group, centre: Vec3): Group => {
  const pivot = new Group();
  content.position.set(-centre[0], -centre[1], -centre[2]);
  pivot.add(content);
  return pivot;
};

export class Rig {
  readonly root = new Group();
  readonly layout: Layout;
  readonly fans: Fan[] = [];
  readonly markers = new Map<PlaceId, Group>();
  readonly pickable: Object3D[] = [];
  readonly board: Board;
  private readonly m: Materials;
  private readonly boardGroup = new Group();
  private readonly bench: Group;
  private readonly mat: Group;
  private readonly stand: Group;
  private readonly chassis: Chassis;
  private readonly cpu: Group;
  private readonly sticks: Group[];
  private readonly drive: Group;
  private readonly driveScrew: Group;
  private readonly paste: ReturnType<typeof buildPaste>;
  private readonly air: AirCooler | null;
  private readonly fanCable: Cable;
  private readonly aio: {
    pump: ReturnType<typeof buildPump>;
    radiator: Group;
    length: number;
    home: Vec3;
    pumpHome: Vec3;
    tubes: Mesh[];
  } | null;
  private readonly boardScrews: Group[];
  private readonly psu: { pivot: Group; home: Vec3; screws: Group[] };
  private readonly gpu: Gpu & { pivot: Group; home: Vec3; centre: Vec3 };
  private readonly ssd: { group: Group; home: Vec3; data: Cable; power: Cable };
  private readonly cables: { panel: Cable; atx: Cable; eps: Cable; gpu: Cable };

  constructor(readonly options: BuildOptions) {
    const layout = layoutFor(options);
    this.layout = layout;
    const m = createMaterials(layout);
    this.m = m;
    const { board, box } = layout;
    const [cx, down] = board.cpu;
    const cy = -down;

    const bench = buildBench(layout, m);
    this.bench = bench.box;
    this.mat = bench.mat;
    this.stand = buildStand(layout, m);
    this.stand.visible = false;
    this.root.add(bench.box, bench.mat, this.stand);

    this.chassis = buildChassis(layout, m);
    this.root.add(this.chassis.group);
    this.fans.push(...this.chassis.fans);
    this.tag(this.chassis.group, 'case');
    this.chassis.fanHolders.forEach((holder) => this.tag(holder.group, 'fans'));

    this.board = buildBoard(layout, m);
    this.boardGroup.add(this.board.group);
    this.root.add(this.boardGroup);
    this.tag(this.board.group, 'motherboard');

    this.cpu = buildCpu(m, options.socket);
    this.boardGroup.add(this.cpu);
    this.tag(this.cpu, 'cpu');

    const sticks = board.dimmX.length === 2 ? [0, 1] : [1, 3];
    this.sticks = sticks.map((index) => {
      const stick = buildRam(m, layout);
      stick.userData.home = [board.dimmX[index]!, -(board.dimmY[0] + board.dimmY[1]) / 2, 0.16];
      stick.userData.slot = index;
      this.boardGroup.add(stick);
      this.tag(stick, 'ram');
      return stick;
    });

    this.drive = buildM2(m);
    this.driveScrew = screw(m, 0.32, 0.34, m.steel);
    this.boardGroup.add(this.drive, this.driveScrew);
    this.tag(this.drive, 'm2');

    this.paste = buildPaste(m);
    this.boardGroup.add(this.paste.dot, this.paste.syringe);
    this.tag(this.paste.dot, 'paste');

    if (options.cooler === 'air') {
      this.air = buildAirCooler(m);
      this.boardGroup.add(this.air.group);
      this.tag(this.air.group, 'cooler');
      this.fans.push(this.air.fan);
      this.aio = null;
    } else {
      this.air = null;
      const pump = buildPump(m);
      const length = radiatorLength(options.radiatorSize);
      const radiator = buildRadiator(m, options.radiatorSize);
      const radiatorX = Math.min(6.4, box.depth - 3.4 - length);
      const tubes = [0, 1].map(() => {
        const mesh = new Mesh(undefined, m.cable);
        mesh.castShadow = true;
        mesh.frustumCulled = false;
        this.tag(mesh, 'cooler');
        this.root.add(mesh);
        return mesh;
      });
      this.aio = {
        pump,
        radiator: radiator.group,
        length,
        home: [radiatorX, box.height - 0.35, 6.6],
        pumpHome: caseSpace(layout, board.cpu, 0.84),
        tubes,
      };
      this.fans.push(...radiator.fans);
      this.tag(pump.group, 'cooler');
      this.tag(radiator.group, 'cooler');
      this.root.add(pump.group, radiator.group);
    }
    const [fx, fy] = cpuFanHeader(layout);
    this.fanCable = new Cable(
      m.cable,
      [
        [cx + 4.3, cy + 5.7, 4.7],
        [cx + 4.9, cy + 6.4, 4.4],
        [fx + 0.3, fy + 0.35, 3.4],
        [fx, fy, 2.4],
        [fx, fy, 1.5],
      ],
      [-0.15, -0.05, 0.05, 0.15].map((x) => () => [x, 0, 0] as Vec3),
      0.055,
      48,
      5,
    ).withPlug(buildPlug(m, [1, 0.4, 0.8], 4, null));
    this.boardGroup.add(this.fanCable);
    this.tag(this.fanCable, 'cables');

    this.boardScrews = board.holes.map((hole) => {
      const piece = screw(m, 0.36, 0.7);
      piece.userData.home = [hole[0], -hole[1], 0.05];
      this.boardGroup.add(piece);
      return piece;
    });

    const psu = buildPsu(m);
    this.fans.push(psu.fan);
    const psuCentre: Vec3 = [PSU[0] / 2, PSU[1] / 2, PSU[2] / 2];
    const psuPivot = pivoted(psu.group, psuCentre);
    this.root.add(psuPivot);
    this.tag(psuPivot, 'psu');
    this.psu = {
      pivot: psuPivot,
      home: [0.2 + psuCentre[0], 0.45 + psuCentre[1], 1.9 + psuCentre[2]],
      screws: psu.screws,
    };

    const gpu = buildGpu(m, Math.min(options.gpuLength, box.depth - 4.5), options.gpuSlots);
    const length = Math.min(options.gpuLength, box.depth - 4.5);
    const gpuCentre: Vec3 = [length / 2, -gpu.thickness / 2, 6];
    const gpuPivot = pivoted(gpu.group, gpuCentre);
    this.root.add(gpuPivot);
    this.tag(gpuPivot, 'gpu');
    this.fans.push(...gpu.fans);
    this.gpu = {
      ...gpu,
      pivot: gpuPivot,
      centre: gpuCentre,
      home: [
        box.boardX + gpuCentre[0],
        box.boardTop - board.pcieY + 0.08 + gpuCentre[1],
        BOARD_Z + 1 + gpuCentre[2],
      ],
    };

    this.ssd = this.buildDrive();
    this.cables = this.buildCables();
    this.buildMarkers();
  }

  private tag(object: Object3D, part: PickId) {
    object.userData.part = part;
    this.pickable.push(object);
  }

  private buildDrive() {
    const { layout, m } = this;
    const { board, box } = layout;
    const [sx, sy] = box.ssd;
    const group = buildSsd(m);
    this.root.add(group);
    this.tag(group, 'ssd');
    const port = caseSpace(layout, [board.w + 0.2, board.sataY], 0.38);
    const flat = (count: number, gap: number) =>
      Array.from({ length: count }, (_, i) => {
        const shift = (i - (count - 1) / 2) * gap;
        return (t: number): Vec3 => [t > 0.5 ? shift : 0, t > 0.5 ? 0 : shift, 0];
      });
    const data = new Cable(
      m.sata,
      [
        [port[0] + 0.3, port[1], port[2]],
        [port[0] + 1.8, port[1], port[2] + 0.5],
        [port[0] + 3.4, port[1] - 2, 2.4],
        [sx - 2.6, sy - 9, 2.6],
        [sx - 1.6, sy - 8.2, 1.7],
        [sx - 1.5, sy - 6.4, 0.5],
        [sx - 1.5, sy - 5.7, 0.34],
      ],
      flat(5, 0.17),
      0.1,
      48,
      6,
    ).withPlug(buildPlug(m, [1.5, 1.1, 0.5], 1, null));
    const socket = new Builder();
    socket.box(m.black, [port[0] + 0.35, port[1], port[2]], [0.9, 1.4, 0.45], {
      r: 0.06,
      segments: 1,
    });
    data.add(socket.build());
    const power = new Cable(
      m.cable,
      [
        [sx + 2.6, 2.4, 6],
        [sx + 2.7, box.shroud - 3, 5.6],
        [sx + 2.4, sy - 9.4, 4],
        [sx + 1.4, sy - 7.6, 1.8],
        [sx + 0.9, sy - 6.4, 0.5],
        [sx + 0.9, sy - 5.7, 0.34],
      ],
      Array.from({ length: 5 }, (_, i) => () => [(i - 2) * 0.36, 0, 0] as Vec3),
      0.13,
      48,
      6,
    ).withPlug(buildPlug(m, [2.5, 1.1, 0.6], 1, null));
    this.root.add(data, power);
    this.tag(data, 'cables');
    this.tag(power, 'cables');
    return { group, home: [sx, sy, 0.02] as Vec3, data, power };
  }

  private buildCables() {
    const { layout, m } = this;
    const { board, box } = layout;
    const gx = grommetX(layout);
    const behind = -1.7;

    const [ax, ay, az] = caseSpace(layout, [board.w - 0.75, board.atxY]);
    const rows = (count: number, gap: number, along: 'x' | 'y', depth: number) =>
      Array.from({ length: count * 2 }, (_, i) => {
        const shift = ((i % count) - (count - 1) / 2) * gap;
        const layer = i < count ? -depth : depth;
        return (t: number): Vec3 => {
          const spread = t > 0.55 ? 1 : 0.35;
          return along === 'y' ? [layer, shift * spread, -layer] : [shift * spread, layer, layer];
        };
      });
    const atx = new Cable(
      m.cable,
      [
        [15.4, 5.8, 9],
        [19.4, 5.4, 7],
        [22, 6, 1],
        [gx, box.shroud + 3, behind],
        [gx + 0.5, ay - 1, behind],
        [gx + 0.35, ay, 0.4],
        [gx + 0.1, ay, 3],
        [ax + 1.5, ay, 4.9],
        [ax + 0.2, ay, 4.1],
        [ax, ay, az + 2],
      ],
      rows(12, 0.42, 'y', 0.2),
      0.165,
      48,
      6,
    ).withPlug(buildPlug(m, [1, 5.25, 1.35], 12, [0.62, 0, 0.1]));

    const [ex, ey, ez] = caseSpace(layout, [4.55, 0.85]);
    const hole = box.boardTop + 1.8;
    const eps = new Cable(
      m.cable,
      [
        [15.4, 3, 6],
        [18.6, 3.4, 4],
        [20, 7, behind],
        [15, hole - 14, behind],
        [ex + 1, hole - 2, behind],
        [ex + 0.2, hole, 0.2],
        [ex + 0.1, hole + 0.3, 2.6],
        [ex, ey + 1.1, 4.3],
        [ex, ey + 0.1, 3.7],
        [ex, ey, ez + 1.9],
      ],
      rows(4, 0.42, 'x', 0.2),
      0.165,
      48,
      6,
    ).withPlug(buildPlug(m, [1.85, 1, 1.35], 4, [0, 0.62, 0.1]));

    const { gpu } = this;
    const top = gpu.home[1] - gpu.centre[1];
    const px = box.boardX + gpu.socket[0];
    const py = top + gpu.socket[1];
    const pz = BOARD_Z + 1 + gpu.socket[2];
    const low = Math.max(box.shroud + 2.2, top - gpu.thickness - 3.4);
    const card = new Cable(
      m.cableAccent,
      [
        [15.4, 3, 12],
        [19, 3.4, 11],
        [23, 6, 2],
        [gx, low - 0.8, behind],
        [gx, low, 0.2],
        [gx + 0.2, low, 4],
        [gx - 0.6, low + 0.2, 12],
        [px + 3.4, low + 1.6, 17.6],
        [px + 0.8, py - 1.2, 18.5],
        [px, py, 17.8],
        [px, py, pz + 0.8],
      ],
      rows(6, 0.32, 'x', 0.16),
      0.14,
      48,
      6,
    ).withPlug(buildPlug(m, [2, 0.86, 1.2], 6, [0, 0.5, 0.1]));

    const [jx, jy, jz] = caseSpace(layout, board.jfp);
    const plugs = new Group();
    const set = new Builder();
    const colours = [m.ivory, m.copper, m.black, m.sata];
    colours.forEach((material, i) => {
      const x = -0.381 + (i % 2) * 0.508;
      const y = i < 2 ? 0.14 : -0.14;
      set.box(material, [x, y, 0], [0.48, 0.25, 1.3], { r: 0.03, segments: 1 });
    });
    plugs.add(set.build());
    const wires = Array.from({ length: 8 }, (_, i) => {
      const x = -0.5 + (i % 4) * 0.25;
      const y = i < 4 ? 0.12 : -0.12;
      return (t: number): Vec3 => (t > 0.6 ? [x, y, 0] : [x * 0.5, 0, y]);
    });
    const start = Math.min(jx + 7, box.shroudLength + 1.6);
    const panel = new Cable(
      m.cable,
      [
        [box.depth - 2, 3, 3],
        [start + 1, 5, 3.4],
        [Math.max(start, jx + 4.6), box.shroud + 0.4, 3.6],
        [jx + 2.6, jy + 0.2, 4.2],
        [jx + 0.5, jy + 0.15, 3.8],
        [jx, jy, jz + 2.2],
        [jx, jy, jz + 1.2],
      ],
      wires,
      0.075,
      48,
      5,
    ).withPlug(plugs);

    for (const cable of [atx, eps, card, panel]) {
      this.root.add(cable);
      this.tag(cable, 'cables');
    }
    return { panel, atx, eps, gpu: card };
  }

  private frameOf(boxes: { centre: Vec3; size: Vec3 }[]): Group {
    const group = new Group();
    const lines = new Builder();
    const fill = new Builder();
    for (const { centre, size } of boxes) {
      const [w, h, d] = size;
      const t = Math.min(0.22, Math.max(0.09, Math.max(w, h, d) * 0.012));
      for (const a of [-1, 1]) {
        for (const b of [-1, 1]) {
          lines.box(
            this.m.mark,
            [centre[0], centre[1] + (a * h) / 2, centre[2] + (b * d) / 2],
            [w + t, t, t],
          );
          lines.box(
            this.m.mark,
            [centre[0] + (a * w) / 2, centre[1], centre[2] + (b * d) / 2],
            [t, h + t, t],
          );
          lines.box(
            this.m.mark,
            [centre[0] + (a * w) / 2, centre[1] + (b * h) / 2, centre[2]],
            [t, t, d + t],
          );
        }
      }
      fill.add(this.m.markFill, new BoxGeometry(w, h, d), centre);
    }
    group.add(lines.build(), fill.build());
    group.traverse((object) => {
      object.renderOrder = 10;
      object.castShadow = false;
      object.receiveShadow = false;
    });
    group.visible = false;
    return group;
  }

  private buildMarkers() {
    const { layout } = this;
    const { board, box } = layout;
    const [cx, down] = board.cpu;
    const mid = -(board.dimmY[0] + board.dimmY[1]) / 2;
    const long = board.dimmY[1] - board.dimmY[0];
    const slot = (index: number) => ({
      centre: [board.dimmX[index]!, mid, 0.55] as Vec3,
      size: [0.85, long + 0.3, 1.2] as Vec3,
    });
    const slotBox = (y: number) => ({
      centre: [9.3, -y, 0.6] as Vec3,
      size: [10.2, 1, 1.2] as Vec3,
    });
    const socketSize: Vec3 =
      layout.socket === 'LGA'
        ? [5.5, 6.6, 0.8]
        : layout.socket === 'AM4'
          ? [5.2, 5.4, 0.7]
          : [5.8, 6, 0.8];
    const lidSize: Vec3 = layout.socket === 'LGA' ? [4.1, 4.8, 1] : [4.4, 4.4, 1];
    const onBoard: Partial<Record<PlaceId, { centre: Vec3; size: Vec3 }[]>> = {
      socket: [{ centre: [cx, -down, 0.4], size: socketSize }],
      'cpu-lid': [{ centre: [cx, -down, 1], size: lidSize }],
      'dimm-pair': board.dimmX.length === 2 ? [slot(0), slot(1)] : [slot(1), slot(3)],
      'm2-top': [{ centre: [board.m2[0] + 4.5, -board.m2[1], 0.35], size: [9.5, 2.6, 0.8] }],
      'pcie-top': [slotBox(board.pcieY)],
      jfp1: [{ centre: [board.jfp[0], -board.jfp[1], 0.5], size: [1.7, 0.95, 1.1] }],
      'atx-header': [{ centre: [board.w - 0.75, -board.atxY, 0.65], size: [1.5, 5.7, 1.4] }],
      'eps-header': [{ centre: [4.55, -0.85, 0.65], size: [2.3, 1.5, 1.4] }],
    };
    if (board.dimmX.length === 4) onBoard['dimm-adjacent'] = [slot(0), slot(1)];
    if (board.pcieLowY) onBoard['pcie-low'] = [slotBox(board.pcieLowY)];

    const io = ioWindow(layout);
    const [sx, sy] = box.ssd;
    const { gpu, psu } = this;
    const inCase: Partial<Record<PlaceId, { centre: Vec3; size: Vec3 }[]>> = {
      tray: [
        {
          centre: [0, (io.y0 + io.y1) / 2, (io.z0 + io.z1) / 2],
          size: [0.8, io.y1 - io.y0 + 0.4, io.z1 - io.z0 + 0.4],
        },
        ...board.holes.map((hole) => ({
          centre: [box.boardX + hole[0], box.boardTop - hole[1], 0.4] as Vec3,
          size: [1.1, 1.1, 0.9] as Vec3,
        })),
      ],
      standoffs: [
        {
          centre: [box.boardX + board.w / 2, box.boardTop - board.h / 2, 0.8],
          size: [board.w, board.h, 0.5],
        },
      ],
      'psu-bay': [{ centre: psu.home, size: [PSU[0] + 0.4, PSU[1] + 0.3, PSU[2] + 0.4] }],
      'ssd-bay': [{ centre: [sx, sy, 0.45], size: [7.4, 10.4, 1] }],
      'gpu-socket': [
        {
          centre: [
            box.boardX + gpu.socket[0],
            gpu.home[1] - gpu.centre[1] + gpu.socket[1],
            BOARD_Z + 1 + gpu.socket[2] - 0.1,
          ],
          size: [2.6, 1.4, 0.9],
        },
      ],
    };
    for (const [id, boxes] of Object.entries(onBoard)) {
      const marker = this.frameOf(boxes);
      this.markers.set(id as PlaceId, marker);
      this.boardGroup.add(marker);
    }
    for (const [id, boxes] of Object.entries(inCase)) {
      const marker = this.frameOf(boxes);
      this.markers.set(id as PlaceId, marker);
      this.root.add(marker);
    }
    for (const [id, marker] of this.markers) marker.userData.place = id;
  }

  showMarkers(ids: readonly PlaceId[], filled: boolean) {
    for (const [id, marker] of this.markers) {
      marker.visible = ids.includes(id);
      marker.children[1]!.visible = filled;
    }
  }

  apply(progress: Progress, active: StepId | null, caseReady: boolean, explode = 0) {
    const at = (id: StepId) => progress[id] ?? 0;
    const shown = (id: StepId) => at(id) > 0 || active === id;
    const { board } = this.layout;
    const [cx, down] = board.cpu;
    const cy = -down;
    const e = ease(explode);

    const cpu = at('cpu');
    this.cpu.visible = shown('cpu');
    const cpuHigh = 1 - span(cpu, 0.32, 0.7);
    const cpuAside = 1 - span(cpu, 0.22, 0.5);
    place(this.cpu, [cx, cy, 0.34 + e * 7], [1.5, -5.5, 7.5], [cpuAside, cpuAside, cpuHigh]);
    this.cpu.rotation.set(cpuAside * 0.55, 0, cpuAside * -0.25);
    if (this.board.frame) {
      const plateOpen = cpu < 0.5 ? span(cpu, 0.06, 0.24) : 1 - span(cpu, 0.72, 0.88);
      const leverOpen = cpu < 0.5 ? span(cpu, 0, 0.16) : 1 - span(cpu, 0.84, 1);
      this.board.frame.rotation.x = -1.95 * Math.max(plateOpen, e);
      this.board.lever.rotation.x = -2.1 * Math.max(leverOpen, e);
    } else {
      const leverOpen = cpu < 0.5 ? span(cpu, 0, 0.2) : 1 - span(cpu, 0.76, 0.96);
      this.board.lever.rotation.x = -1.55 * Math.max(leverOpen, e);
    }

    const ram = at('ram');
    this.sticks.forEach((stick, index) => {
      stick.visible = shown('ram');
      const delay = index * 0.12;
      const down1 = 1 - span(ram, 0.2 + delay, 0.7 + delay);
      const aside = 1 - span(ram, 0.12 + delay, 0.45 + delay);
      const home = stick.userData.home as Vec3;
      place(
        stick,
        [home[0], home[1], home[2] + e * 9],
        [3 + index * 1.6, -2, 9],
        [aside, aside, down1],
      );
      stick.rotation.set(0, 0, aside * 0.12);
      const open = ram < 0.5 ? span(ram, 0, 0.14) : 1 - span(ram, 0.7 + delay, 0.82 + delay);
      const clips = this.board.clips[stick.userData.slot as number]!;
      clips[0]!.rotation.x = -0.55 * Math.max(open, e);
      clips[1]!.rotation.x = 0.55 * Math.max(open, e);
    });

    const m2 = at('m2');
    this.drive.visible = shown('m2');
    const tilt = 1 - span(m2, 0.55, 0.72);
    const near = 1 - span(m2, 0, 0.32);
    const slide = 1 - span(m2, 0.34, 0.54);
    const angle = Math.PI / 6;
    const reach = slide * 2.2;
    place(
      this.drive,
      [
        board.m2[0] + 0.74 + reach * Math.cos(angle),
        -board.m2[1],
        0.3 + reach * Math.sin(angle) + e * 6,
      ],
      [2, -5, 7],
      near,
    );
    this.drive.rotation.set(near * 0.4, -angle * tilt, 0);
    this.driveScrew.visible = m2 > 0.7;
    const turn = 1 - span(m2, 0.72, 0.98);
    place(this.driveScrew, [board.m2[0] + 8.72, -board.m2[1], 0.38 + e * 9], [0, 0, 5], turn);
    this.driveScrew.rotation.z = turn * -14;

    const paste = at('paste');
    const cooled = at('cooler');
    const lid = 0.34 + 0.4;
    const grown = span(paste, 0.4, 0.72);
    this.paste.dot.visible = paste > 0.4 && cooled < 0.62 && e < 0.01;
    this.paste.dot.position.set(cx, cy, lid);
    this.paste.dot.scale.set(0.2 + grown * 0.8, 0.2 + grown * 0.8, 0.12 + grown * 0.5);
    const here = active === 'paste' && paste < 0.99;
    this.paste.syringe.visible = here;
    const away = paste < 0.5 ? 1 - span(paste, 0, 0.36) : span(paste, 0.76, 0.99);
    place(this.paste.syringe, [cx, cy, lid + 0.3], [5, -4, 7], away);
    this.paste.syringe.rotation.set(0.35, 0.3, 0);

    const tighten = (screws: Group[], from: number, until: number, drop: number) => {
      const step = (until - from) / (screws.length + 1);
      screws.forEach((piece, index) => {
        const first = span(cooled, from + index * step, from + (index + 1.6) * step);
        const home = piece.userData.home as Vec3;
        place(piece, home, [0, 0, drop], 1 - first);
        piece.rotation.z = first * 12;
      });
    };
    if (this.air) {
      const { group, screws } = this.air;
      group.visible = shown('cooler');
      const high = 1 - span(cooled, 0.14, 0.6);
      const aside = 1 - span(cooled, 0, 0.36);
      place(group, [cx, cy, 0.76 + e * 19], [2, -7, 9], [aside, aside, high]);
      group.rotation.set(aside * 0.22, 0, 0);
      tighten(screws, 0.6, 0.88, 0.9);
      this.fanCable.reveal(e > 0.01 ? 0 : span(cooled, 0.86, 1));
    } else {
      this.fanCable.reveal(0);
    }
    if (this.aio) this.poseAio(cooled, shown('cooler'), e, tighten);

    const caseT = at('case');
    const { chassis } = this;
    chassis.group.visible = caseReady || shown('case') || at('motherboard') > 0;
    chassis.standoffs.forEach((piece, index) => {
      const delay = 0.04 + index * 0.05;
      piece.visible = caseT > delay;
      const left = 1 - span(caseT, delay, delay + 0.16);
      place(piece, piece.userData.home as Vec3, [0, 0, 9], left);
      piece.rotation.z = left * 9;
    });
    chassis.shield.visible = caseT > 0.6;
    place(
      chassis.shield,
      chassis.shield.userData.home as Vec3,
      [11, -1, 7],
      [1 - span(caseT, 0.64, 0.98), 1 - span(caseT, 0.64, 0.9), 1 - span(caseT, 0.64, 0.88)],
    );
    chassis.fanHolders.forEach(({ group, home, out }) => place(group, home, out, e));

    this.poseBoard(at('motherboard'), e);
    this.bench.visible =
      at('motherboard') < 0.999 && e < 0.01 && !(active === null && at('check') > 0);

    const psuT = at('psu');
    this.psu.pivot.visible = shown('psu');
    place(
      this.psu.pivot,
      [this.psu.home[0], this.psu.home[1], this.psu.home[2] + e * 26],
      [11, 9, 24],
      [1 - span(psuT, 0.2, 0.5), 1 - span(psuT, 0.2, 0.48), 1 - span(psuT, 0.34, 0.78)],
    );
    const roll = 1 - span(psuT, 0.14, 0.42);
    this.psu.pivot.rotation.set(roll * -1.45, roll * 0.3, 0);
    this.psu.screws.forEach((piece, index) => {
      const left = 1 - span(psuT, 0.76 + index * 0.05, 0.86 + index * 0.05);
      piece.visible = psuT > 0.76 + index * 0.05;
      place(piece, piece.userData.home as Vec3, [-6, 0, 0], left);
    });

    const ssdT = at('ssd');
    this.ssd.group.visible = shown('ssd');
    place(
      this.ssd.group,
      [this.ssd.home[0], this.ssd.home[1], this.ssd.home[2] + e * 10],
      [3, -2, 16],
      [1 - span(ssdT, 0, 0.26), 1 - span(ssdT, 0, 0.26), 1 - span(ssdT, 0.06, 0.36)],
    );
    this.ssd.group.rotation.set((1 - span(ssdT, 0, 0.3)) * -0.3, 0, 0);
    const wired = e < 0.01;
    this.ssd.data.reveal(wired ? span(ssdT, 0.36, 0.7) : 0);
    this.ssd.power.reveal(wired ? span(ssdT, 0.66, 1) : 0);

    const pull = (cable: Cable, id: StepId, from: number) => {
      const t = MathUtils.clamp(at(id) / 0.96, 0, 1);
      const out = from + (1 - from) * Math.sin((t * Math.PI) / 2);
      cable.reveal(wired && shown(id) ? out : 0);
    };
    pull(this.cables.panel, 'front-panel', 0.3);
    pull(this.cables.atx, 'atx24', emerges(this.cables.atx));
    pull(this.cables.eps, 'eps', emerges(this.cables.eps));
    pull(this.cables.gpu, 'gpu-power', emerges(this.cables.gpu));

    this.poseGpu(at('gpu'), shown('gpu'), e);
  }

  private poseBoard(t: number, e: number) {
    const { layout, boardGroup } = this;
    const { box, bench } = layout;
    const flat = new Quaternion().setFromEuler(new Euler(-Math.PI / 2, 0, 0));
    const tilted = new Quaternion().setFromEuler(new Euler(0, -0.24, 0));
    const start = new Vector3(...bench);
    const via = new Vector3(box.boardX + 4.4, box.boardTop, 13);
    const home = new Vector3(box.boardX, box.boardTop, BOARD_Z + e * 5);
    const first = span(t, 0, 0.44);
    if (t < 0.44) {
      boardGroup.position.lerpVectors(start, via, first);
      boardGroup.position.y += Math.sin(first * Math.PI) * 9;
      boardGroup.position.z += Math.sin(first * Math.PI) * 14;
      boardGroup.quaternion.slerpQuaternions(flat, tilted, first);
    } else {
      const across = span(t, 0.44, 0.62);
      const seat = span(t, 0.5, 0.74);
      boardGroup.position.set(
        MathUtils.lerp(via.x, home.x, across),
        home.y,
        MathUtils.lerp(via.z, home.z, seat),
      );
      boardGroup.quaternion.slerpQuaternions(tilted, new Quaternion(), seat);
    }
    const order = this.boardScrews.map((_, index) => index);
    const centre = layout.board.centreHole;
    order.splice(order.indexOf(centre), 1);
    order.unshift(centre);
    order.forEach((index, turn) => {
      const piece = this.boardScrews[index]!;
      const from = turn === 0 ? 0.74 : 0.82 + turn * 0.012;
      const left = 1 - span(t, from, from + 0.1);
      piece.visible = t > from;
      place(piece, piece.userData.home as Vec3, [0, 0, 8], left);
      piece.rotation.z = left * -12;
    });
  }

  private poseGpu(t: number, visible: boolean, e: number) {
    const { gpu, chassis } = this;
    gpu.pivot.visible = visible;
    place(
      gpu.pivot,
      [gpu.home[0], gpu.home[1] - e * 3, gpu.home[2] + e * 30],
      [9, 3, 23],
      [1 - span(t, 0.2, 0.48), 1 - span(t, 0.2, 0.46), 1 - span(t, 0.4, 0.76)],
    );
    const roll = 1 - span(t, 0.18, 0.44);
    gpu.pivot.rotation.set(roll * -1.3, roll * 0.22, 0);
    const taken = Math.min(3, Math.ceil((gpu.thickness + 0.4) / SLOT_PITCH));
    chassis.covers.forEach((cover, index) => {
      const left = index < taken ? span(t, index * 0.03, 0.14 + index * 0.03) : 0;
      place(cover, cover.userData.home as Vec3, [9, 1.5, 9], left);
      cover.rotation.set(0, left * 0.9, 0);
      cover.visible = left < 0.98;
    });
    const latch = t < 0.5 ? span(t, 0.05, 0.16) : 1 - span(t, 0.76, 0.86);
    this.board.pcieLatch.rotation.y = 0.6 * Math.max(latch, e);
    gpu.screws.forEach((piece, index) => {
      const from = 0.84 + index * 0.06;
      const left = 1 - span(t, from, from + 0.1);
      piece.visible = t > from;
      place(piece, piece.userData.home as Vec3, [0, 0, 6], left);
      piece.rotation.z = left * -10;
    });
  }

  private poseAio(
    t: number,
    visible: boolean,
    e: number,
    tighten: (screws: Group[], from: number, until: number, drop: number) => void,
  ) {
    const { pump, radiator, length, home, pumpHome, tubes } = this.aio!;
    pump.group.visible = visible;
    radiator.visible = visible;
    for (const tube of tubes) tube.visible = visible;
    if (!visible) return;
    const intoCase = 1 - span(t, 0, 0.3);
    const up = 1 - span(t, 0.2, 0.44);
    place(radiator, [home[0], home[1] + e * 15, home[2]], [0, -5, 22], [0, up, intoCase]);
    const above = 1 - span(t, 0.36, 0.66);
    place(
      pump.group,
      [pumpHome[0], pumpHome[1], pumpHome[2] + e * 12],
      [4, -5, 15],
      [1 - span(t, 0.3, 0.56), 1 - span(t, 0.3, 0.56), above + intoCase * 0.8],
    );
    tighten(pump.screws, 0.66, 0.96, 0.9);
    tubes.forEach((tube, index) => {
      const side = index ? 0.9 : -0.9;
      const p = pump.group.position;
      const r = radiator.position;
      const endX = r.x + length - 1;
      const endZ = r.z + (index ? 4.4 : 7.4);
      const midY = Math.min(p.y + 6.2 + index * 0.4, r.y - 7.1 + index * 0.5);
      const curve = new CatmullRomCurve3(
        [
          new Vector3(p.x + side, p.y + 3.6, p.z + 1.9),
          new Vector3(p.x + side, p.y + 4.8, p.z + 2.6),
          new Vector3(p.x + side + 5, midY, Math.max(p.z, 4) + 5.6 + e * 3.5),
          new Vector3(endX - 5, r.y - 8.2 + index * 1.2 - e * 1.5, endZ + 1.2 + e * 9),
          new Vector3(endX - 0.3, r.y - 6.2, endZ + 0.2),
          new Vector3(endX, r.y - 2.6, endZ),
        ],
        false,
        'centripetal',
      );
      tube.geometry?.dispose();
      tube.geometry = new TubeGeometry(curve, 40, 0.55, 10);
    });
  }

  present(board: boolean, chassis: boolean) {
    this.bench.visible = false;
    this.mat.visible = false;
    this.stand.visible = true;
    this.board.group.visible = board;
    this.chassis.group.visible = chassis;
    if (!board) for (const piece of this.boardScrews) piece.visible = false;
  }

  spin(angle: number) {
    for (const piece of this.fans) piece.rotor.rotation.z = angle;
  }

  anchor(name: string, out: Vector3): Vector3 | null {
    const { layout } = this;
    const { board, box } = layout;
    const [cx, down] = board.cpu;
    const onBoard = (x: number, y: number, z: number) =>
      this.boardGroup.localToWorld(out.set(x, -y, z));
    const slot = /^dimm-(\d)$/.exec(name);
    if (slot) {
      const x = board.dimmX[Number(slot[1]) - 1];
      const raised = this.sticks.some(
        (stick) => stick.visible && stick.userData.slot === Number(slot[1]) - 1,
      );
      return x === undefined ? null : onBoard(x, board.dimmY[1] - 0.6, raised ? 3.6 : 1.2);
    }
    switch (name) {
      case 'cpu-triangle':
        return this.cpu.localToWorld(
          layout.socket === 'LGA'
            ? out.set(-1.68, -2.05, 0.16)
            : layout.socket === 'AM4'
              ? out.set(-1.8, -1.8, 0.16)
              : out.set(-1.8, -1.8, 0.3),
        );
      case 'cpu-lever':
        return this.board.lever.localToWorld(out.set(...this.board.leverTip));
      case 'ram-notch':
        return this.sticks[1]!.localToWorld(
          out.set(0.1, keyOffset(board.dimmY) + (board.dimmY[0] + board.dimmY[1]) / 2, 0.2),
        );
      case 'm2-slot':
        return onBoard(board.m2[0] + 0.3, board.m2[1], 0.6);
      case 'm2-screw':
        return onBoard(board.m2[0] + 8.72, board.m2[1], 0.5);
      case 'paste-dot':
        return onBoard(cx, down, 0.9);
      case 'cooler-fan':
        return onBoard(cx + 4.8, down, 11);
      case 'cpu-fan': {
        const [x, y] = cpuFanHeader(layout);
        return onBoard(x, -y, 1.4);
      }
      case 'radiator':
        return this.aio
          ? this.aio.radiator.localToWorld(out.set(this.aio.length / 2, -2.6, 12))
          : null;
      case 'pump':
        return this.aio ? this.aio.pump.group.localToWorld(out.set(0, 0, 3.1)) : null;
      case 'standoff':
        return out
          .set(...(this.chassis.standoffs[board.centreHole]!.userData.home as Vec3))
          .setZ(0.7);
      case 'io-window': {
        const io = ioWindow(layout);
        return out.set(0.2, io.y0 + 2, (io.z0 + io.z1) / 2);
      }
      case 'centre-screw': {
        const [x, y] = board.holes[board.centreHole]!;
        return onBoard(x, y, 0.2);
      }
      case 'jfp1':
        return onBoard(board.jfp[0], board.jfp[1], 1.2);
      case 'psu-fan':
        return this.psu.pivot.localToWorld(out.set(2, -PSU[1] / 2, PSU[2] / 2 - 1));
      case 'psu-rear':
        return this.psu.pivot.localToWorld(out.set(-PSU[0] / 2, 1.4, PSU[2] / 2));
      case 'sata-port':
        return onBoard(board.w + 0.2, board.sataY, 1.2);
      case 'ssd-plugs':
        return this.ssd.group.localToWorld(out.set(0, -5.6, 0.6));
      case 'atx':
        return onBoard(board.w - 0.75, board.atxY, 2.2);
      case 'eps':
        return onBoard(4.55, 0.85, 2.2);
      case 'pcie-latch':
        return onBoard(14.1, board.pcieY, 1);
      case 'gpu-bracket':
        return this.gpu.group.localToWorld(out.set(0, -0.6, 11.2));
      case 'gpu-power':
        return out.set(
          box.boardX + this.gpu.socket[0],
          this.gpu.home[1] - this.gpu.centre[1] + this.gpu.socket[1],
          BOARD_Z + 1.4 + this.gpu.socket[2],
        );
      default:
        return null;
    }
  }

  benchPoint(x: number, y: number, z = 0): Vector3 {
    const [bx, by, bz] = this.layout.bench;
    return new Vector3(bx + x, by + z, bz + y);
  }

  dispose() {
    this.root.traverse((object) => {
      if (object instanceof Mesh) object.geometry?.dispose();
    });
    for (const material of Object.values(this.m)) {
      if ('map' in material && material.map) material.map.dispose();
      material.dispose();
    }
  }
}

/* buildBoard: The motherboard in its own space (see `layout`), with the pieces that move kept apart: the lever
   (and, for LGA sockets, the load frame) of the CPU socket, the clips of the memory slots and the latch of the
   graphics slot.
   header: A shrouded power socket seen from above, one well per pin, with the tab its latch clicks onto. */
import { Group } from 'three';
import { Builder, rectHole, rectShape } from './kit.ts';
import { PCB, SLOT_PITCH, type Layout, type Vec3 } from './layout.ts';
import type { Materials } from './materials';

export type Board = {
  group: Group;
  frame: Group | null;
  lever: Group;
  leverTip: Vec3;
  clips: Group[][];
  pcieLatch: Group;
};

function hinged(content: Group, pivot: Vec3): Group {
  const hinge = new Group();
  hinge.position.set(...pivot);
  hinge.add(content);
  return hinge;
}

function header(
  b: Builder,
  m: Materials,
  centre: [number, number],
  columns: number,
  rows: number,
  tab: 'top' | 'right',
) {
  const pitch = 0.42;
  const w = columns * pitch + 0.16;
  const h = rows * pitch + 0.16;
  const outline = rectShape(-w / 2, -h / 2, w / 2, h / 2, 0.05);
  for (let x = 0; x < columns; x++) {
    for (let y = 0; y < rows; y++) {
      const px = -w / 2 + 0.08 + pitch * (x + 0.5);
      const py = -h / 2 + 0.08 + pitch * (y + 0.5);
      outline.holes.push(rectHole(px - 0.15, py - 0.15, px + 0.15, py + 0.15, 0.04));
      b.box(m.gold, [centre[0] + px, centre[1] + py, 0.45], [0.09, 0.09, 0.8]);
    }
  }
  b.shape(m.ivory, outline, 1.1, [centre[0], centre[1], 0]);
  b.box(m.blackSoft, [centre[0], centre[1], 0.08], [w - 0.05, h - 0.05, 0.12]);
  if (tab === 'top') b.box(m.ivory, [centre[0], centre[1] + h / 2 + 0.07, 0.62], [0.5, 0.14, 0.5]);
  else b.box(m.ivory, [centre[0] + w / 2 + 0.07, centre[1], 0.62], [0.14, 0.5, 0.5]);
}

export function buildBoard(layout: Layout, m: Materials): Board {
  const { board } = layout;
  const group = new Group();
  const b = new Builder();

  b.slab(m.pcbEdge, [0, -board.h, -PCB], [board.w, 0, -0.004]);
  b.decal(m.pcb, [board.w / 2, -board.h / 2, 0], [board.w, board.h]);

  const [io0, io1] = board.ioY;
  b.slab(m.steel, [-0.25, -io1 + 0.4, 0.02], [2.6, -io0 - 0.3, 2.9]);
  const cover = rectShape(0, -io1 + 0.1, 3.3, -io0 + 0.1, 0.35);
  b.shape(m.graphiteDark, cover, 3.3, [0.15, 0, 0]);
  b.slab(m.copper, [2.55, -io1 + 1, 3.29], [2.7, -io0 - 0.9, 3.34]);
  b.slab(m.graphite, [0.7, -io0 - 1.2, 3.28], [2.1, -io0 - 1.05, 3.33]);
  for (let i = 0; i < 6; i++) {
    b.slab(m.graphite, [0.7, -io1 + 1.2 + i * 0.34, 3.28], [2.1, -io1 + 1.32 + i * 0.34, 3.34]);
  }

  const [cx, down] = board.cpu;
  const cy = -down;
  const small = board.w < 20;
  const sideX = small ? 3.55 : 3.95;
  const sideTop = -(small ? 2.4 : 3);
  const sideBottom = -(small ? 11 : 12.4);
  b.slab(m.graphiteDark, [sideX, sideBottom, 0.15], [sideX + 1.15, sideTop, 0.7]);
  for (let i = 0; i < 7; i++) {
    b.slab(
      m.graphite,
      [sideX, sideBottom, 0.75 + i * 0.24],
      [sideX + 1.15, sideTop, 0.87 + i * 0.24],
    );
  }
  b.slab(m.graphiteDark, [sideX + 0.4, sideBottom + 0.2, 0.6], [sideX + 0.75, sideTop - 0.2, 2.5]);
  const topLeft = 6.1;
  const topRight = small ? 12.3 : 13.4;
  b.slab(m.graphiteDark, [topLeft, -2.4, 0.15], [topRight, -1.1, 0.7]);
  for (let i = 0; i < 6; i++) {
    b.slab(m.graphite, [topLeft, -2.4, 0.75 + i * 0.24], [topRight, -1.1, 0.87 + i * 0.24]);
  }
  b.slab(m.graphiteDark, [topLeft + 0.2, -1.95, 0.6], [topRight - 0.2, -1.55, 2.25]);

  const chokes = small ? 5 : 7;
  for (let i = 0; i < chokes; i++) {
    const y = sideTop - 0.6 - i * ((sideTop - sideBottom - 1.2) / (chokes - 1));
    if (cx - 3.6 - (sideX + 1.2) > 0.6) {
      b.box(m.graphite, [sideX + 1.55, y, 0.28], [0.62, 0.8, 0.52], { r: 0.06, segments: 1 });
    }
  }
  for (let i = 0; i < 6; i++) {
    const x = topLeft + 0.5 + i * ((topRight - topLeft - 1) / 5);
    b.box(m.graphite, [x, -2.85, 0.28], [0.78, 0.6, 0.52], { r: 0.06, segments: 1 });
  }
  const can = (x: number, y: number, r = 0.26, h = 0.62) => {
    b.cyl(m.black, [x, y, h / 2], r, h, 'z', 16);
    b.cyl(m.aluminium, [x, y, h + 0.01], r * 0.92, 0.04, 'z', 16);
  };
  for (const [x, y] of [
    [cx + 3.95, cy + 2.2],
    [cx + 3.95, cy + 1.3],
    [cx + 3.95, cy - 1.2],
    [cx + 3.95, cy - 2.1],
    [cx - 1.4, cy - 4.2],
    [cx - 0.4, cy - 4.2],
    [cx + 0.9, cy - 4.2],
  ] as const) {
    can(x, y, 0.22, 0.5);
  }

  if (layout.socket === 'AM4') {
    b.box(m.ivory, [cx, cy, 0.168], [4.4, 4.4, 0.335], { r: 0.06, segments: 1 });
    b.box(m.ivory, [cx + 0.15, cy + 2.55, 0.19], [4.7, 0.78, 0.38], { r: 0.06, segments: 1 });
    b.box(m.ivory, [cx + 2.35, cy, 0.16], [0.32, 4.4, 0.32], { r: 0.04, segments: 1 });
    b.box(m.ivory, [cx + 2.48, cy - 2.0, 0.28], [0.22, 0.35, 0.18], { r: 0.03, segments: 1 });
    b.decal(m.pinGrid, [cx, cy, 0.338], [3.84, 3.84]);
  } else if (layout.socket === 'LGA') {
    b.box(m.graphiteDark, [cx, cy, 0.09], [5.5, 6.6, 0.18], { r: 0.08, segments: 1 });
    b.box(m.ivory, [cx, cy, 0.2], [4.25, 5, 0.22], { r: 0.08, segments: 1 });
    b.decal(m.contacts, [cx, cy, 0.318], [3.45, 4.2]);
    const wall = rectShape(-2.125, -2.5, 2.125, 2.5, 0.1);
    wall.holes.push(rectHole(-1.92, -2.3, 1.92, 2.3, 0.05));
    b.shape(m.ivory, wall, 0.26, [cx, cy, 0.2]);
    b.box(m.ivory, [cx - 1.86, cy + 1.515, 0.33], [0.16, 0.24, 0.24]);
    b.box(m.ivory, [cx + 1.86, cy + 1.515, 0.33], [0.16, 0.24, 0.24]);
  } else {
    b.box(m.graphiteDark, [cx, cy, 0.09], [5.9, 6.1, 0.18], { r: 0.08, segments: 1 });
    b.box(m.ivory, [cx, cy, 0.2], [4.5, 4.5, 0.22], { r: 0.08, segments: 1 });
    b.decal(m.contacts, [cx, cy, 0.318], [3.7, 3.7]);
    const wall = rectShape(-2.25, -2.25, 2.25, 2.25, 0.1);
    wall.holes.push(rectHole(-2.04, -2.04, 2.04, 2.04, 0.06));
    b.shape(m.ivory, wall, 0.26, [cx, cy, 0.2]);
  }
  const mountX = layout.socket === 'LGA' ? 3.45 : 4.1 * (small ? 0.86 : 0.93);
  for (const x of [-mountX, mountX]) {
    for (const y of [-3.1, 3.1]) {
      b.cyl(m.steel, [cx + x, cy + y, 0.14], 0.42, 0.28, 'z', 20);
      b.cyl(m.blackSoft, [cx + x, cy + y, 0.29], 0.2, 0.04, 'z', 16);
    }
  }

  const clips: Group[][] = [];
  board.dimmX.forEach((x, index) => {
    const paired = board.dimmX.length === 2 || index % 2 === 1;
    const plastic = paired ? m.ivory : m.black;
    const [y0, y1] = board.dimmY;
    const top = -y0 - 0.35;
    const bottom = -y1 + 0.35;
    const outline = rectShape(-0.33, bottom, 0.33, top, 0.04);
    const key = keyOffset(board.dimmY);
    outline.holes.push(rectHole(-0.09, bottom + 0.3, 0.09, key - 0.1));
    outline.holes.push(rectHole(-0.09, key + 0.1, 0.09, top - 0.3));
    b.shape(plastic, outline, 0.72, [x, 0, 0.02]);
    b.slab(m.gold, [x - 0.2, bottom + 0.35, 0.03], [x + 0.2, top - 0.35, 0.12]);
    const pair: Group[] = [];
    for (const end of [1, -1]) {
      const y = end > 0 ? top : bottom;
      b.box(plastic, [x, y + end * 0.14, 0.5], [0.72, 0.3, 0.98], { r: 0.05, segments: 1 });
      const clip = new Builder();
      clip.box(plastic, [0, end * 0.02, 0.5], [0.42, 0.24, 1.15], { r: 0.07, segments: 1 });
      clip.box(plastic, [0, -end * 0.12, 0.98], [0.3, 0.26, 0.22], { r: 0.05, segments: 1 });
      const hinge = hinged(clip.build(), [x, y + end * 0.22, 0.62]);
      group.add(hinge);
      pair.push(hinge);
    }
    clips.push(pair);
  });

  const x16 = (y: number, bright: boolean) => {
    const plastic = bright ? m.steel : m.black;
    const outline = rectShape(4.5, -0.36, 13.6, 0.36, 0.05);
    outline.holes.push(rectHole(4.7, -0.09, 5.85, 0.09));
    outline.holes.push(rectHole(6.05, -0.09, 13.4, 0.09));
    b.shape(plastic, outline, 1.08, [0, y, 0]);
    b.slab(m.black, [4.62, y - 0.2, 0.9], [13.5, y - 0.1, 1.1]);
    b.slab(m.black, [4.62, y + 0.1, 0.9], [13.5, y + 0.2, 1.1]);
    b.slab(m.gold, [4.7, y - 0.08, 0.1], [13.4, y + 0.08, 0.3]);
  };
  x16(-board.pcieY, true);
  if (board.pcieLowY) x16(-board.pcieLowY, false);
  for (const y of board.pcieShortY) {
    const outline = rectShape(4.5, -0.34, 7, 0.34, 0.05);
    outline.holes.push(rectHole(4.7, -0.09, 6.8, 0.09));
    b.shape(m.black, outline, 1.05, [0, -y, 0]);
  }
  b.box(m.black, [13.95, -board.pcieY, 0.4], [0.7, 0.6, 0.8], { r: 0.05, segments: 1 });
  const latch = new Builder();
  latch.box(m.ivory, [0.22, 0, 0.3], [0.55, 0.5, 0.2], { r: 0.06, segments: 1 });
  latch.box(m.ivory, [0, 0, 0.1], [0.2, 0.42, 0.6], { r: 0.05, segments: 1 });
  const pcieLatch = hinged(latch.build(), [14.05, -board.pcieY, 0.75]);
  group.add(pcieLatch);

  const m2Socket = (x: number, y: number) => {
    b.box(m.black, [x + 0.35, y, 0.24], [0.8, 2.25, 0.46], { r: 0.05, segments: 1 });
    b.slab(m.gold, [x + 0.7, y - 0.95, 0.2], [x + 0.78, y + 0.95, 0.28]);
    b.cyl(m.brass, [x + 8.72, y, 0.12], 0.3, 0.24, 'z', 18);
    b.cyl(m.blackSoft, [x + 8.72, y, 0.25], 0.11, 0.02, 'z', 12);
  };
  m2Socket(board.m2[0], -board.m2[1]);
  if (board.m2LowY) {
    const y = -board.m2LowY;
    b.box(m.graphiteDark, [9, y, 0.42], [8.8, 2.3, 0.7], { r: 0.12 });
    for (let i = 0; i < 9; i++)
      b.slab(m.graphite, [5.2 + i * 0.5, y - 0.9, 0.75], [5.4 + i * 0.5, y + 0.9, 0.82]);
    b.slab(m.copper, [10.6, y - 0.05, 0.75], [12.9, y + 0.05, 0.8]);
  }

  if (board.chipset) {
    const [x0, y0, x1, y1] = board.chipset;
    b.box(m.graphiteDark, [(x0 + x1) / 2, -(y0 + y1) / 2, 0.5], [x1 - x0, y1 - y0, 0.85], {
      r: 0.18,
    });
    const lines = Math.floor((y1 - y0 - 1) / 0.5);
    for (let i = 0; i < lines; i++) {
      b.slab(
        i === 1 ? m.copper : m.graphite,
        [x0 + 0.6, -y0 - 0.75 - i * 0.5, 0.92],
        [x1 - 0.6 - i * 0.32, -y0 - 0.6 - i * 0.5, 0.97],
      );
    }
  }

  header(b, m, [4.55, -0.85], 4, 2, 'top');
  header(b, m, [board.w - 0.75, -board.atxY], 2, 12, 'right');

  for (let i = 0; i < (small ? 1 : 2); i++) {
    const y = -board.sataY - i * 1.9;
    b.slab(m.black, [board.w - 1.5, y - 0.8, 0.05], [board.w + 0.15, y + 0.8, 1.35]);
    for (const z of [0.38, 1.02]) {
      b.slab(m.ivory, [board.w + 0.1, y - 0.62, z - 0.18], [board.w + 0.19, y + 0.62, z + 0.18]);
      b.slab(m.black, [board.w + 0.15, y - 0.48, z - 0.05], [board.w + 0.22, y + 0.48, z + 0.05]);
      b.slab(m.black, [board.w + 0.15, y + 0.36, z - 0.05], [board.w + 0.22, y + 0.48, z + 0.13]);
    }
  }

  const pins = (x: number, y: number, columns: number, missing = -1, base = m.black) => {
    b.box(base, [x, y, 0.13], [columns * 0.254 + 0.04, 0.55, 0.26]);
    for (let c = 0; c < columns; c++) {
      for (let r = 0; r < 2; r++) {
        if (r === 0 && c === missing) continue;
        b.box(
          m.gold,
          [x + (c - (columns - 1) / 2) * 0.254, y + (r === 0 ? 0.127 : -0.127), 0.45],
          [0.07, 0.07, 0.8],
        );
      }
    }
  };
  pins(board.jfp[0], -board.jfp[1], 5, 4);
  if (!small) {
    const edge = -board.jfp[1];
    pins(3, edge, 5, 3);
    pins(7, edge, 5, 4);
    pins(10.2, edge, 5, 4);
    b.box(m.blackSoft, [17.6, edge, 0.3], [2.8, 0.7, 0.6]);
    b.cyl(m.steel, [18.6, -(board.pcieY - 1.2), 0.2], 0.95, 0.36, 'z', 32);
  }
  const fanHeader = (x: number, y: number) => {
    b.box(m.ivory, [x, y, 0.14], [1.05, 0.48, 0.28]);
    b.box(m.ivory, [x, y + 0.2, 0.48], [0.62, 0.1, 0.66]);
    for (let i = 0; i < 4; i++) {
      b.box(m.gold, [x - 0.38 + i * 0.254, y - 0.05, 0.5], [0.07, 0.07, 0.8]);
    }
  };
  const [fx, fy] = cpuFanHeader(layout);
  fanHeader(fx, fy);
  if (!small) fanHeader(fx + 1.6, fy);

  for (let i = 0; i < 4; i++) {
    const y = -board.pcieY + 1 + i * 0.02 - i * SLOT_PITCH * 0.3;
    b.box(m.black, [2.4, y, 0.08], [0.7, 0.45, 0.14]);
  }
  if (!small) {
    b.box(m.pcbDark, [2.1, -(board.h - 4.4), 0.1], [1.4, 1.4, 0.16]);
    can(3.6, -(board.h - 3.6));
    can(4.4, -(board.h - 3.6));
    can(5.2, -(board.h - 3.6));
  }

  group.add(b.build('board'));

  let frame: Group | null = null;
  let lever: Group;
  let leverTip: Vec3;

  if (layout.socket === 'AM4') {
    const rod = new Builder();
    rod.cyl(m.steel, [-0.35, 0, 0], 0.09, 0.7, 'x', 12);
    rod.cyl(m.steel, [0, -2.4, 0], 0.075, 4.8, 'y', 10);
    rod.box(m.steel, [0.16, -4.95, 0.02], [0.42, 0.36, 0.08], { r: 0.02, segments: 1 });
    lever = hinged(rod.build(), [cx + 2.52, cy + 2.55, 0.28]);
    leverTip = [0.2, -4.95, 0.05];
    group.add(lever);
  } else if (layout.socket === 'LGA') {
    const plate = new Builder();
    const steel = rectShape(-2.42, -5.9, 2.42, 0.1, 0.18);
    steel.holes.push(rectHole(-1.62, -5.02, 1.62, -0.88, 0.1));
    plate.shape(m.steel, steel, 0.12, [0, 0, 0]);
    plate.box(m.steel, [0, -5.97, 0.05], [1.2, 0.3, 0.1], { r: 0.04, segments: 1 });
    plate.cyl(m.steel, [0, 0.06, 0.04], 0.11, 4.2, 'x', 12);
    frame = hinged(plate.build(), [cx, cy + 2.95, 0.56]);
    group.add(frame);

    const rod = new Builder();
    rod.tube(
      m.steel,
      [
        [-0.5, 0, 0],
        [0, 0, 0],
        [0.04, -0.4, 0],
        [0.04, -5.5, 0],
        [0.16, -6, 0.08],
        [0.62, -6.25, 0.12],
      ],
      0.085,
      40,
      8,
    );
    lever = hinged(rod.build(), [cx + 2.66, cy + 3.05, 0.42]);
    leverTip = [0.6, -6.2, 0.1];
    group.add(lever);
  } else {
    const plate = new Builder();
    const steel = rectShape(-2.62, -5.35, 2.62, 0.1, 0.18);
    steel.holes.push(rectHole(-1.78, -4.48, 1.78, -0.92, 0.12));
    plate.shape(m.steel, steel, 0.12, [0, 0, 0]);
    plate.box(m.steel, [0, -5.42, 0.05], [1.3, 0.3, 0.1], { r: 0.04, segments: 1 });
    plate.cyl(m.steel, [0, 0.06, 0.04], 0.11, 4.6, 'x', 12);
    frame = hinged(plate.build(), [cx, cy + 2.7, 0.56]);
    group.add(frame);

    const rod = new Builder();
    rod.tube(
      m.steel,
      [
        [-0.5, 0, 0],
        [0, 0, 0],
        [0.04, -0.4, 0],
        [0.04, -5, 0],
        [0.16, -5.5, 0.08],
        [0.62, -5.75, 0.12],
      ],
      0.085,
      40,
      8,
    );
    lever = hinged(rod.build(), [cx + 2.86, cy + 2.8, 0.42]);
    leverTip = [0.6, -5.7, 0.1];
    group.add(lever);
  }

  return { group, frame, lever, leverTip, clips, pcieLatch };
}

export function keyOffset([y0, y1]: [number, number]): number {
  return -(y0 + (y1 - y0) * 0.46);
}

export function cpuFanHeader(layout: Layout): [number, number] {
  return layout.board.w < 20 ? [11.6, -0.5] : [13.1, -0.55];
}

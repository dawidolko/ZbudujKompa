/* buildChassis: The case with its left side open and the shroud over the power supply cut away, so everything
   that goes in stays visible. Sheets are cut from real outlines: the tray has its cable openings, the rear
   wall its I/O window, fan opening, slot covers and power supply opening.
   covers: The blanking plates the graphics card replaces.
   caseSpace: A point of the board, seen from the case.
   buildBench: The box the board lies on and the mat under everything.
   buildStand: The round stand that takes the place of both when a build is on show. */
import { Group, Shape } from 'three';
import { Builder, circleHole, fan, rectHole, rectShape, type Fan } from './kit';
import { BOARD_Z, SLOT_PITCH, type Layout, type Vec2, type Vec3 } from './layout';
import type { Materials } from './materials';
import { screw, standoff } from './parts';

export type Chassis = {
  group: Group;
  fans: Fan[];
  fanHolders: { group: Group; home: Vec3; out: Vec3 }[];
  covers: Group[];
  standoffs: Group[];
  shield: Group;
};

export const FLOOR = -1.4;

export function caseSpace(layout: Layout, [x, y]: Vec2, z = 0): Vec3 {
  return [layout.box.boardX + x, layout.box.boardTop - y, BOARD_Z + z];
}

export function grommetX(layout: Layout): number {
  return layout.box.boardX + layout.board.w + 2.3;
}

export function buildChassis(layout: Layout, m: Materials): Chassis {
  const { board, box } = layout;
  const { depth, height, front, back, shroud } = box;
  const group = new Group();
  const b = new Builder();
  const slotY = box.boardTop - board.pcieY;
  const fanY = box.boardTop - 7.6;
  const fanZ = 12.2;

  const rear = rectShape(back, 0, front, height, 0.4);
  const io = ioWindow(layout);
  rear.holes.push(rectHole(io.z0, io.y0, io.z1, io.y1));
  rear.holes.push(rectHole(2.6, slotY - 2.5 * SLOT_PITCH - 0.1, 13.2, slotY + 0.62));
  rear.holes.push(rectHole(1.9, 0.75, 16.5, 9.1, 0.2));
  for (let ring = 0; ring < 5; ring++) {
    const radius = 1 + ring * 1.12;
    const count = 6 + ring * 6;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      rear.holes.push(
        circleHole(fanZ + Math.cos(angle) * radius, fanY + Math.sin(angle) * radius, 0.44),
      );
    }
  }
  b.shape(m.sheet, rear, 0.14, [0, 0, 0], [0, -Math.PI / 2, 0]);

  const trayEnd = depth - 3.6;
  const tray = rectShape(0, shroud, trayEnd, height - 0.2);
  const gx = grommetX(layout);
  const cpu = caseSpace(layout, board.cpu);
  tray.holes.push(rectHole(cpu[0] - 5.6, cpu[1] - 5.2, cpu[0] + 5.6, cpu[1] + 4.6, 0.5));
  const grommets: [number, number][] = [
    [box.boardTop - board.atxY - 3.6, box.boardTop - board.atxY + 3.6],
  ];
  if (board.h > 20) {
    grommets.push([shroud + 1, shroud + 5.6]);
    if (board.h > 30) grommets.push([box.boardTop - 21.5, box.boardTop - 15]);
  } else {
    grommets.push([shroud + 0.8, shroud + 4.4]);
  }
  for (const [y0, y1] of grommets) tray.holes.push(rectHole(gx - 1.1, y0, gx + 1.1, y1, 0.7));
  const epsX = box.boardX + 4.6;
  tray.holes.push(rectHole(epsX - 2.2, box.boardTop + 0.75, epsX + 2.2, box.boardTop + 2.9, 0.5));
  b.shape(m.sheetInner, tray, 0.12, [0, 0, -0.12]);
  for (const [y0, y1] of grommets) {
    const rim = rectShape(gx - 1.35, y0 - 0.25, gx + 1.35, y1 + 0.25, 0.9);
    rim.holes.push(rectHole(gx - 0.95, y0 + 0.15, gx + 0.95, y1 - 0.15, 0.6));
    b.shape(m.rubber, rim, 0.24, [0, 0, -0.1]);
  }
  const lip = rectShape(epsX - 2.45, box.boardTop + 0.5, epsX + 2.45, box.boardTop + 3.15, 0.7);
  lip.holes.push(rectHole(epsX - 2.05, box.boardTop + 0.9, epsX + 2.05, box.boardTop + 2.75, 0.45));
  b.shape(m.rubber, lip, 0.24, [0, 0, -0.1]);
  for (let i = 0; i < 6; i++) {
    b.slab(
      m.sheetDark,
      [trayEnd - 2.6, height - 5 - i * 1.1, 0],
      [trayEnd - 0.7, height - 4.6 - i * 1.1, 0.05],
    );
  }

  b.slab(m.sheetDark, [0, 0.2, back], [depth, height - 0.2, back + 0.12]);

  const roof = rectShape(-0.14, -front, depth, -back, 0.4);
  const slots = Math.floor((depth - 9) / 1.05);
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < slots; i++) {
      const x = 4.6 + i * 1.05;
      const z = 3 + row * 5;
      roof.holes.push(rectHole(x, -z - 4.2, x + 0.5, -z, 0.24));
    }
  }
  b.shape(m.sheet, roof, 0.3, [0, height - 0.3, 0], [-Math.PI / 2, 0, 0]);
  const floor = rectShape(-0.14, -front, depth, -back, 0.4);
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 12; i++) {
      floor.holes.push(
        rectHole(2 + i * 1.05, -6.2 - row * 4.7, 2.5 + i * 1.05, -2 - row * 4.7, 0.24),
      );
    }
  }
  b.shape(m.sheet, floor, 0.3, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  b.slab(m.sheet, [-0.14, height - 0.9, front - 0.35], [depth, height - 0.05, front], { r: 0.12 });
  b.slab(m.sheet, [-0.14, 0.05, front - 0.35], [depth, 0.95, front], { r: 0.12 });
  b.slab(m.sheet, [-0.14, 0.3, front - 0.35], [0.7, height - 0.3, front], { r: 0.12 });

  const deck = rectShape(0, -front + 0.6, box.shroudLength, 0, 0.3);
  for (let i = 0; i < 14; i++) {
    for (let row = 0; row < 2; row++) {
      deck.holes.push(rectHole(9 + i * 0.9, -9 - row * 5, 9.45 + i * 0.9, -5 - row * 5, 0.2));
    }
  }
  b.shape(m.sheet, deck, 0.16, [0, shroud - 0.16, 0], [-Math.PI / 2, 0, 0]);
  b.slab(m.sheet, [0, shroud - 1.5, front - 0.75], [box.shroudLength, shroud, front - 0.6]);
  b.slab(m.sheet, [box.shroudLength - 0.14, 0.3, 0], [box.shroudLength, shroud, front - 0.6]);
  b.slab(
    m.glowPsu,
    [box.shroudLength - 8.6, shroud - 0.85, front - 0.61],
    [box.shroudLength - 1.4, shroud - 0.7, front - 0.57],
  );

  const count = box.fans;
  const size = 12;
  const lowest = height - 1.2 - count * 12.2 + 6;
  const wall = rectShape(back, 0, front, height, 0.4);
  for (let i = 0; i < count; i++) wall.holes.push(circleHole(8.6, lowest + i * 12.2, 5.6));
  b.shape(m.sheet, wall, 0.14, [depth, 0, 0], [0, -Math.PI / 2, 0]);

  const bezel = rectShape(back, -0.1, front, height + 0.1, 0.9);
  bezel.holes.push(rectHole(back + 1.6, 1.8, front - 1.6, height - 2.2, 0.5));
  b.shape(m.sheet, bezel, 1.7, [depth + 1.7, 0, 0], [0, -Math.PI / 2, 0]);
  const ribs = Math.floor((front - back - 3.4) / 0.95);
  for (let i = 0; i < ribs; i++) {
    const z = back + 2.1 + i * 0.95;
    b.slab(m.graphiteDark, [depth + 0.5, 1.6, z], [depth + 1.55, height - 2, z + 0.5]);
  }
  b.slab(m.glowCase, [depth + 1.68, height - 1.35, 7.2], [depth + 1.74, height - 1.2, 9.6]);
  b.cyl(m.steel, [depth - 2.4, height + 0.06, 15], 0.72, 0.16, 'y', 28);
  b.cyl(m.glowCase, [depth - 2.4, height + 0.14, 15], 0.36, 0.06, 'y', 24);
  for (const z of [9.6, 11.6]) {
    b.slab(m.black, [depth - 2.8, height - 0.02, z], [depth - 2, height + 0.03, z + 1.3]);
  }

  for (const x of [3.4, depth - 4]) {
    for (const z of [0.4, front - 3.2]) {
      b.box(m.graphiteDark, [x, FLOOR / 2, z + 1], [4.4, -FLOOR, 2], { r: 0.3 });
    }
  }
  group.add(b.build('case'));

  const fans: Fan[] = [];
  const fanHolders: Chassis['fanHolders'] = [];
  const mount = (home: Vec3, out: Vec3, flip: boolean) => {
    const piece = fan(size, 2.5, {
      frame: m.fanFrame,
      blade: m.fanBlade,
      hub: m.fanHub,
      ring: m.glowCase,
    });
    piece.rotation.y = flip ? -Math.PI / 2 : Math.PI / 2;
    const holder = new Group();
    holder.add(piece);
    holder.position.set(...home);
    group.add(holder);
    fans.push(piece);
    fanHolders.push({ group: holder, home, out });
  };
  mount([1.35, fanY, fanZ], [-10, 0, 0], false);
  for (let i = 0; i < count; i++) mount([depth - 1.45, lowest + i * 12.2, 8.6], [10, 0, 0], false);

  const covers = [0, 1, 2].map((i) => {
    const plate = new Builder();
    const outline = rectShape(2.5, -0.92, 13.1, 0.92, 0.06);
    for (let hole = 0; hole < 9; hole++) {
      outline.holes.push(rectHole(3.4 + hole * 1.02, -0.45, 4 + hole * 1.02, 0.45, 0.2));
    }
    plate.shape(m.sheetDark, outline, 0.1, [0, 0, 0], [0, -Math.PI / 2, 0]);
    plate.slab(m.sheetDark, [-1, -0.92, 13], [0, 0.92, 13.1]);
    const cover = new Group();
    cover.add(plate.build('cover'));
    const head = screw(m, 0.3, 0.4);
    head.position.set(-0.55, 0, 13.1);
    cover.add(head);
    cover.userData.home = [0.14, slotY - i * SLOT_PITCH - 0.35, 0];
    group.add(cover);
    return cover;
  });

  const standoffs = board.holes.map((hole) => {
    const piece = standoff(m);
    piece.userData.home = [box.boardX + hole[0], box.boardTop - hole[1], 0];
    group.add(piece);
    return piece;
  });

  const shield = new Group();
  const s = new Builder();
  const panel = rectShape(io.z0 - 0.2, io.y0 - 0.2, io.z1 + 0.2, io.y1 + 0.2, 0.15);
  const openings = Math.floor((io.y1 - io.y0 - 0.8) / 1.65);
  for (let i = 0; i < openings; i++) {
    const y = io.y0 + 0.5 + i * 1.65;
    if (i % 3 === 0) {
      panel.holes.push(rectHole(io.z0 + 0.5, y, io.z0 + 1.9, y + 1.2, 0.08));
      panel.holes.push(rectHole(io.z0 + 2.3, y, io.z0 + 3.5, y + 1.2, 0.08));
    } else {
      panel.holes.push(rectHole(io.z0 + 0.5, y, io.z0 + 3.5, y + 1.2, 0.08));
    }
  }
  s.shape(m.steel, panel, 0.1, [0, 0, 0], [0, -Math.PI / 2, 0]);
  shield.add(s.build('shield'));
  shield.userData.home = [0.12, 0, 0];
  group.add(shield);

  return { group, fans, fanHolders, covers, standoffs, shield };
}

export function ioWindow(layout: Layout) {
  const [top, bottom] = layout.board.ioY;
  return {
    z0: BOARD_Z - 0.1,
    z1: BOARD_Z + 3.9,
    y0: layout.box.boardTop - bottom,
    y1: layout.box.boardTop - top + 0.6,
  };
}

export function buildBench(layout: Layout, m: Materials): { box: Group; mat: Group } {
  const { board, bench } = layout;
  const box = new Builder();
  const pad = 2;
  const x0 = bench[0] - pad;
  const x1 = bench[0] + board.w + pad;
  const z0 = bench[2] - pad;
  const z1 = bench[2] + board.h + pad;
  const top = bench[1] - 1.05;
  const wall = new Shape();
  wall.moveTo(x0, -z1);
  wall.lineTo(x1, -z1);
  wall.lineTo(x1, -z0);
  wall.lineTo(x0, -z0);
  wall.closePath();
  wall.holes.push(rectHole(x0 + 0.35, -z1 + 0.35, x1 - 0.35, -z0 - 0.35));
  box.shape(m.cardboard, wall, top - FLOOR + 0.5, [0, FLOOR, 0], [-Math.PI / 2, 0, 0]);
  box.slab(m.foam, [x0 + 0.35, FLOOR, z0 + 0.35], [x1 - 0.35, top, z1 - 0.35]);
  for (const x of [bench[0] + 3, bench[0] + board.w - 3]) {
    box.slab(m.foam, [x - 1.6, top, z0 + 1.6], [x + 1.6, bench[1] - 0.2, z1 - 1.6], { r: 0.3 });
  }
  box.decal(m.boxLabel, [x0 + 7.4, (top + FLOOR) / 2 + 0.2, z1 + 0.01], [11, 3.1]);

  const mat = new Builder();
  const left = x0 - 5;
  const right = layout.box.depth + 9;
  mat.box(
    m.mat,
    [(left + right) / 2, FLOOR - 0.25, 8],
    [right - left, 0.5, Math.max(board.h + 18, 46)],
    { r: 0.2 },
  );
  return { box: box.build('bench'), mat: mat.build('mat') };
}

export function buildStand(layout: Layout, m: Materials): Group {
  const { depth } = layout.box;
  const radius = Math.max(27, depth * 0.62);
  const stand = new Builder();
  const centre = [depth / 2, 0, 9] as const;
  stand.cyl(m.stand, [centre[0], FLOOR - 0.9, centre[2]], radius, 1.8, 'y', 96);
  stand.cyl(m.standTop, [centre[0], FLOOR + 0.02, centre[2]], radius - 1.1, 0.05, 'y', 96);
  return stand.build('stand');
}

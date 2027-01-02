/* The parts that go onto the board or into the case, each in a space whose origin is where it is fixed.
   buildCpu: Origin in the middle of the underside.
   buildRam: Origin at the bottom of the contacts, length along y, height along z.
   buildM2: Origin at the contact edge, the drive running along x.
   buildAirCooler: Origin on the CPU lid, the tower growing along z, its fan on the side of the memory.
   buildRadiator, buildPump: The liquid cooler. The tubes are drawn by the timeline, because both ends move.
   buildGpu: Origin at the slot on the rear wall. The card runs along x, stands out along z and has its fans
   facing down.
   buildPsu: Origin at the rear lower corner. The fan faces down and the mains socket the rear.
   screw: A Phillips screw with its head at the origin, pointing towards negative z. */
import { Group, Shape, SphereGeometry } from 'three';
import type { RadiatorSize, SocketKind } from '@/lib/build3d/options';
import { Builder, circleHole, fan, rectHole, rectShape, type Fan } from './kit.ts';
import { SLOT_PITCH, type Layout, type Vec3 } from './layout.ts';
import { keyOffset } from './board.ts';
import type { Materials } from './materials';

export function screw(m: Materials, radius = 0.3, length = 0.6, material = m.steel): Group {
  const b = new Builder();
  b.cyl(material, [0, 0, 0.07], radius, 0.16, 'z', 18, radius * 0.82);
  b.cyl(material, [0, 0, -length / 2], radius * 0.45, length, 'z', 10);
  b.box(m.black, [0, 0, 0.15], [radius * 1.1, radius * 0.24, 0.03]);
  b.box(m.black, [0, 0, 0.15], [radius * 0.24, radius * 1.1, 0.03]);
  return b.build('screw');
}

export function standoff(m: Materials): Group {
  const b = new Builder();
  b.cyl(m.brass, [0, 0, 0.35], 0.32, 0.7, 'z', 6);
  b.cyl(m.black, [0, 0, 0.705], 0.13, 0.02, 'z', 14);
  return b.build('standoff');
}

export function buildCpu(m: Materials, socket: SocketKind = 'AM5'): Group {
  const b = new Builder();
  if (socket === 'LGA') {
    const w = 1.875;
    const h = 2.25;
    const ny0 = 1.35;
    const ny1 = 1.68;
    const nd = 0.16;
    const pcb = new Shape();
    pcb.moveTo(-w, -h);
    pcb.lineTo(w, -h);
    pcb.lineTo(w, ny0);
    pcb.lineTo(w - nd, ny0);
    pcb.lineTo(w - nd, ny1);
    pcb.lineTo(w, ny1);
    pcb.lineTo(w, h);
    pcb.lineTo(-w, h);
    pcb.lineTo(-w, ny1);
    pcb.lineTo(-w + nd, ny1);
    pcb.lineTo(-w + nd, ny0);
    pcb.lineTo(-w, ny0);
    pcb.closePath();
    b.shape(m.cpuGreen, pcb, 0.13, [0, 0, 0.005]);
    b.box(m.lid, [0, 0, 0.175], [3.56, 2.4, 0.08], { r: 0.03 });
    b.box(m.lid, [0, 0, 0.27], [3.12, 4.04, 0.26], { r: 0.06 });
    b.decal(m.cpuLabel, [0, 0, 0.402], [2.4, 2.4]);
    const corner = new Shape();
    corner.moveTo(-1.85, -2.23);
    corner.lineTo(-1.37, -2.23);
    corner.lineTo(-1.85, -1.75);
    corner.closePath();
    b.shape(m.gold, corner, 0.02, [0, 0, 0.135]);
    const under = new Builder();
    under.decal(m.contacts, [0, 0, -0.001], [3.45, 4.2], [Math.PI, 0, 0]);
    const group = b.build('cpu');
    group.add(under.build());
    return group;
  }
  if (socket === 'AM4') {
    b.box(m.cpuGreen, [0, 0, 0.07], [4, 4, 0.13]);
    b.box(m.lid, [0, 0, 0.18], [3.52, 3.52, 0.09], { r: 0.04 });
    b.box(m.lid, [0, 0, 0.3], [3.36, 3.36, 0.2], { r: 0.06 });
    b.decal(m.cpuLabel, [0.1, 0.1, 0.402], [2.6, 2.6]);
    const corner = new Shape();
    corner.moveTo(-1.98, -1.98);
    corner.lineTo(-1.58, -1.98);
    corner.lineTo(-1.98, -1.58);
    corner.closePath();
    b.shape(m.gold, corner, 0.02, [0, 0, 0.135]);
    for (let ix = 0; ix < 16; ix++) {
      for (let iy = 0; iy < 16; iy++) {
        if (ix >= 6 && ix <= 9 && iy >= 6 && iy <= 9) continue;
        if (ix === 0 && iy === 0) continue;
        b.box(m.gold, [-1.8 + ix * 0.24, -1.8 + iy * 0.24, -0.085], [0.06, 0.06, 0.18]);
      }
    }
    return b.build('cpu');
  }
  b.box(m.cpuGreen, [0, 0, 0.07], [4, 4, 0.13]);
  b.box(m.lid, [0, 0, 0.2], [3.62, 3.62, 0.12], { r: 0.05 });
  b.box(m.lid, [0, 0, 0.3], [3.3, 3.3, 0.2], { r: 0.06 });
  b.decal(m.cpuLabel, [0.1, 0.1, 0.402], [2.6, 2.6]);
  const corner = new Shape();
  corner.moveTo(-1.98, -1.98);
  corner.lineTo(-1.3, -1.98);
  corner.lineTo(-1.98, -1.3);
  corner.closePath();
  b.shape(m.gold, corner, 0.02, [0, 0, 0.27]);
  const under = new Builder();
  under.decal(m.contacts, [0, 0, -0.001], [3.8, 3.8], [Math.PI, 0, 0]);
  const group = b.build('cpu');
  group.add(under.build());
  return group;
}

export function buildRam(m: Materials, layout: Layout): Group {
  const b = new Builder();
  const [y0, y1] = layout.board.dimmY;
  const length = y1 - y0 - 0.8;
  const mid = -(y0 + y1) / 2;
  const key = keyOffset(layout.board.dimmY) - mid;
  const pcb = rectShape(-length / 2, 0, length / 2, 3.1, 0.06);
  pcb.holes.push(rectHole(key - 0.1, 0.02, key + 0.1, 0.42, 0.04));
  const upright: Vec3 = [Math.PI / 2, Math.PI / 2, 0];
  b.shape(m.pcbDark, pcb, 0.13, [-0.065, 0, 0], upright);
  for (const side of [-0.075, 0.075]) {
    const pins = Math.floor(length / 0.17);
    for (let i = 0; i < pins; i++) {
      const y = -length / 2 + 0.12 + i * 0.17;
      if (Math.abs(y - key) < 0.18) continue;
      b.box(m.gold, [side, y, 0.2], [0.012, 0.11, 0.34]);
    }
  }
  for (const side of [-1, 1]) {
    b.box(m.graphiteDark, [side * 0.21, 0, 2], [0.24, length - 0.15, 2.5], { r: 0.09 });
    b.box(m.graphite, [side * 0.34, 0, 2.05], [0.03, length - 1.4, 1.1], { r: 0.012, segments: 1 });
    b.box(m.glowRam, [side * 0.345, 0, 2.95], [0.03, length - 2.2, 0.1]);
  }
  b.box(m.graphite, [0, 0, 3.3], [0.62, length - 0.15, 0.24], { r: 0.1 });
  for (let i = 0; i < 7; i++) {
    b.box(m.glowRam, [0, -length / 2 + 1.5 + i * ((length - 3) / 6), 3.44], [0.5, 1.1, 0.1], {
      r: 0.04,
      segments: 1,
    });
  }
  return b.build('ram');
}

export function buildM2(m: Materials): Group {
  const b = new Builder();
  const pcb = rectShape(0, -1.1, 8, 1.1, 0.04);
  pcb.holes.push(circleHole(8, 0, 0.18));
  pcb.holes.push(rectHole(0.001, 0.62, 0.42, 0.74));
  b.shape(m.pcbDark, pcb, 0.09, [0, 0, -0.045]);
  for (let i = 0; i < 26; i++) {
    const y = -1.02 + i * 0.08;
    if (Math.abs(y - 0.68) < 0.09) continue;
    b.box(m.gold, [0.2, y, 0.05], [0.36, 0.05, 0.012]);
  }
  b.box(m.black, [1.55, 0, 0.12], [1.2, 1.2, 0.14], { r: 0.03, segments: 1 });
  b.box(m.black, [3.5, 0, 0.12], [1.3, 1.7, 0.14], { r: 0.03, segments: 1 });
  b.box(m.black, [5.6, 0, 0.12], [1.3, 1.7, 0.14], { r: 0.03, segments: 1 });
  b.decal(m.m2Label, [4.55, 0, 0.2], [5.6, 1.86]);
  return b.build('m2');
}

export function buildPaste(m: Materials): { dot: Group; syringe: Group } {
  const dot = new Group();
  const blob = new Builder();
  blob.add(m.pasteGrey, new SphereGeometry(0.36, 24, 16), [0, 0, 0.02]);
  dot.add(blob.build('paste'));
  const b = new Builder();
  b.cyl(m.ivory, [0, 0, 0.9], 0.08, 1.6, 'z', 14, 0.2);
  b.cyl(m.ivory, [0, 0, 1.85], 0.28, 0.4, 'z', 20, 0.62);
  b.cyl(m.ivory, [0, 0, 4.4], 0.62, 4.8, 'z', 28);
  b.cyl(m.pcbEdge, [0, 0, 3.9], 0.635, 2.4, 'z', 28);
  b.cyl(m.copper, [0, 0, 5.3], 0.64, 0.2, 'z', 28);
  b.box(m.ivory, [0, 0, 6.8], [2.2, 0.9, 0.16], { r: 0.07 });
  b.cyl(m.blackSoft, [0, 0, 7.8], 0.36, 2.2, 'z', 20);
  b.cyl(m.blackSoft, [0, 0, 8.95], 0.68, 0.2, 'z', 24);
  return { dot, syringe: b.build('syringe') };
}

export type AirCooler = { group: Group; screws: Group[]; fan: Fan };

export function buildAirCooler(m: Materials): AirCooler {
  const group = new Group();
  const b = new Builder();
  b.box(m.copper, [0, 0, 0.35], [3.8, 3.9, 0.7], { r: 0.06 });
  b.box(m.aluminium, [0, 0, 1.05], [3.9, 4.2, 0.8], { r: 0.08 });
  const arms = rectShape(-3.95, -0.55, 3.95, 0.55, 0.5);
  for (const y of [-3.1, 3.1]) b.shape(m.steel, arms, 0.16, [0, y, 0.32]);
  b.box(m.steel, [0, 0, 1.52], [1.1, 7, 0.18], { r: 0.05, segments: 1 });

  const fins = 40;
  const outline = rectShape(-2.45, -6, 2.15, 6, 0.3);
  for (let i = 0; i < fins; i++) {
    b.shape(m.fins, outline, 0.05, [0, 0, 4.6 + i * 0.262]);
  }
  b.box(m.graphiteDark, [-0.15, 0, 15.2], [4.6, 12, 0.22], { r: 0.1 });
  b.box(m.glowCooler, [-0.15, 0, 15.33], [0.16, 6, 0.05]);
  for (let i = 0; i < 4; i++) {
    const x = -1.35 + i * 0.9;
    const reach = 4.7 - (i % 2) * 1.1;
    for (const side of [-1, 1]) {
      b.tube(
        m.steel,
        [
          [x * 0.85, side * 0.3, 0.62],
          [x * 0.85, side * 1.7, 0.7],
          [x * 0.95, side * (reach - 0.7), 1.9],
          [x, side * reach, 3.6],
          [x, side * reach, 5.2],
          [x, side * reach, 15.1],
        ],
        0.29,
        36,
        10,
      );
    }
  }
  group.add(b.build('cooler'));

  const blades = fan(12, 2.5, {
    frame: m.fanFrame,
    blade: m.fanBlade,
    hub: m.fanHub,
    ring: m.glowCooler,
  });
  blades.rotation.y = Math.PI / 2;
  blades.position.set(3.5, 0, 9.7);
  group.add(blades);
  const clip = new Builder();
  for (const y of [-6.08, 6.08]) {
    clip.tube(
      m.steel,
      [
        [-1.9, y * 0.985, 7],
        [0, y, 6.6],
        [4.75, y, 6.2],
        [4.85, y * 0.93, 5.2],
      ],
      0.05,
      20,
      6,
    );
    clip.tube(
      m.steel,
      [
        [-1.9, y * 0.985, 12.4],
        [0, y, 12.8],
        [4.75, y, 13.2],
        [4.85, y * 0.93, 14.2],
      ],
      0.05,
      20,
      6,
    );
  }
  group.add(clip.build('clips'));

  const screws = [
    [-1, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
  ].map(([x, y]) => {
    const piece = screw(m, 0.42, 1);
    piece.userData.home = [x! * 3.45, y! * 3.1, 0.55];
    group.add(piece);
    return piece;
  });
  return { group, screws, fan: blades };
}

export function buildPump(m: Materials): { group: Group; screws: Group[] } {
  const group = new Group();
  const b = new Builder();
  b.box(m.copper, [0, 0, 0.2], [4.6, 4.6, 0.4], { r: 0.05 });
  b.box(m.graphiteDark, [0, 0, 1.6], [6.4, 6.4, 2.5], { r: 0.5, segments: 4 });
  b.cyl(m.graphite, [0, 0, 2.92], 2.75, 0.24, 'z', 48);
  b.cyl(m.glowCooler, [0, 0, 3.0], 2.4, 0.14, 'z', 48);
  b.cyl(m.black, [0, 0, 3.03], 2.22, 0.14, 'z', 48);
  for (const y of [-3.1, 3.1])
    b.shape(m.steel, rectShape(-3.9, -0.5, 3.9, 0.5, 0.45), 0.16, [0, y, 0.32]);
  for (const x of [-0.9, 0.9]) {
    b.cyl(m.black, [x, 3.3, 1.9], 0.5, 0.9, 'y', 18);
  }
  group.add(b.build('pump'));
  const screws = [
    [-1, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
  ].map(([x, y]) => {
    const piece = screw(m, 0.42, 1);
    piece.userData.home = [x! * 3.45, y! * 3.1, 0.55];
    group.add(piece);
    return piece;
  });
  return { group, screws };
}

export function radiatorLength(size: RadiatorSize): number {
  return size === 360 ? 39.6 : 27.6;
}

export function buildRadiator(
  m: Materials,
  size: RadiatorSize = 240,
): { group: Group; fans: Fan[] } {
  const group = new Group();
  const b = new Builder();
  const length = radiatorLength(size);
  b.slab(m.black, [0, -2.7, 0], [2, 0, 12], { r: 0.15 });
  b.slab(m.black, [length - 2, -2.7, 0], [length, 0, 12], { r: 0.15 });
  b.slab(m.black, [2, -2.7, 0], [length - 2, 0, 0.35]);
  b.slab(m.black, [2, -2.7, 11.65], [length - 2, 0, 12]);
  for (let i = 0; i < 9; i++) {
    b.slab(m.graphiteDark, [2, -2.45, 0.75 + i * 1.28], [length - 2, -0.2, 0.95 + i * 1.28]);
  }
  const fins = Math.floor((length - 4.25) / 0.405) + 1;
  for (let i = 0; i < fins; i++) {
    b.slab(m.graphite, [2.2 + i * 0.405, -2.35, 0.4], [2.25 + i * 0.405, -0.3, 11.6]);
  }
  group.add(b.build('radiator'));
  const centres = size === 360 ? [7.8, 19.8, 31.8] : [7.8, 19.8];
  const fans = centres.map((x) => {
    const piece = fan(12, 2.5, {
      frame: m.fanFrame,
      blade: m.fanBlade,
      hub: m.fanHub,
      ring: m.glowCooler,
    });
    piece.rotation.x = Math.PI / 2;
    piece.position.set(x, -3.96, 6);
    group.add(piece);
    return piece;
  });
  return { group, fans };
}

export type Gpu = { group: Group; fans: Fan[]; screws: Group[]; socket: Vec3; thickness: number };

export function buildGpu(m: Materials, length: number, slots: number): Gpu {
  const group = new Group();
  const thickness = slots * SLOT_PITCH - 0.5;
  const top = 12.2;
  const b = new Builder();
  b.slab(m.pcbDark, [0.3, -0.16, 0.35], [length - 1.4, 0, 11.4]);
  b.slab(m.pcbDark, [4.75, -0.16, -0.6], [5.82, 0, 0.4]);
  b.slab(m.pcbDark, [6.08, -0.16, -0.6], [13.35, 0, 0.4]);
  for (let i = 0; i < 82; i++) {
    const x = 4.85 + i * 0.104;
    if (x > 5.74 && x < 6.14) continue;
    if (x > 13.3) break;
    b.slab(m.gold, [x, 0, -0.55], [x + 0.065, 0.012, -0.05]);
    b.slab(m.gold, [x, -0.172, -0.55], [x + 0.065, -0.16, -0.05]);
  }

  b.slab(m.graphite, [0.9, 0.06, 0.6], [length, 0.3, top], { r: 0.1 });
  for (let i = 0; i < 9; i++) {
    b.box(m.black, [length - 2 - i * 0.62, 0.3, 6.6], [0.24, 0.05, 6.4], { rot: [0, 0.28, 0] });
  }
  b.slab(m.glowGpu, [2.2, 0.29, 2.1], [9.6, 0.33, 2.24]);
  b.slab(m.graphiteDark, [2.2, 0.28, 2.9], [6.6, 0.33, 3.02]);

  const under = -thickness;
  for (let i = 0; i < Math.floor((length - 3) / 0.34); i++) {
    const x = 1.9 + i * 0.34;
    b.slab(m.fins, [x, under + 1.2, 1.1], [x + 0.05, -0.35, top - 0.35]);
  }
  const face = rectShape(1, -top, length, -0.75, 0.7);
  const count = length < 22 ? 1 : length < 27 ? 2 : 3;
  const size = Math.min(10.6, (length - 1.6) / count - 0.2);
  const centres = Array.from({ length: count }, (_, i) => 1 + ((length - 1) * (i + 0.5)) / count);
  centres.forEach((x) => face.holes.push(circleHole(x, -(top + 0.75) / 2, size / 2)));
  b.shape(m.graphiteDark, face, 0.9, [0, under, 0], [-Math.PI / 2, 0, 0]);
  b.slab(m.graphiteDark, [1, under + 0.3, top - 0.25], [length, -0.35, top], { r: 0.1 });
  b.slab(m.graphiteDark, [1, under + 0.3, 0.75], [length, under + 1.4, 1], { r: 0.1 });
  b.slab(m.graphiteDark, [length - 0.3, under + 0.3, 0.9], [length, -0.35, top - 0.1], { r: 0.1 });
  b.slab(m.glowGpu, [1.8, under + 0.75, top - 0.02], [length - 1.2, under + 0.87, top + 0.03]);
  b.decal(m.gpuLabel, [5.6, (under - 0.1) / 2 + 0.35, top + 0.012], [7, 1.42]);

  const socketX = length * 0.62;
  b.box(m.black, [socketX, -0.75, top - 0.15], [2.1, 0.95, 0.7], { r: 0.05, segments: 1 });
  b.box(m.gold, [socketX, -0.75, top + 0.19], [1.7, 0.3, 0.03]);

  const plate = rectShape(-1.1, under - 0.1, top - 1, 0.7, 0.1);
  for (let i = 0; i < 4; i++) {
    plate.holes.push(rectHole(1.4 + i * 2.1, -1.35, 3 + i * 2.1, -0.6, 0.1));
  }
  for (let i = 0; i < 12; i++) {
    plate.holes.push(rectHole(1 + i * 0.78, under + 0.5, 1.4 + i * 0.78, -1.9, 0.1));
  }
  b.shape(m.steel, plate, 0.1, [0, 0, 0], [0, -Math.PI / 2, 0]);
  b.slab(m.steel, [-1.1, under - 0.1, top - 1.05], [0, 0.7, top - 0.95]);
  for (let i = 0; i < 4; i++) {
    b.slab(m.black, [-0.02, -1.3, 1.5 + i * 2.1], [0.9, -0.65, 2.9 + i * 2.1]);
  }
  group.add(b.build('gpu'));

  const fans = centres.map((x) => {
    const piece = fan(
      size - 0.2,
      1.5,
      { frame: m.fanFrame, blade: m.fanBlade, hub: m.fanHub },
      { frame: false, blades: 11 },
    );
    piece.rotation.x = Math.PI / 2;
    piece.position.set(x, under + 0.62, (top + 0.75) / 2);
    group.add(piece);
    return piece;
  });

  const screws = [0, 1].map((i) => {
    const piece = screw(m, 0.3, 0.6);
    piece.userData.home = [-0.6, 0.1 - i * SLOT_PITCH, top - 0.95];
    group.add(piece);
    return piece;
  });
  return { group, fans, screws, socket: [socketX, -0.75, top + 0.2], thickness };
}

export const PSU: Vec3 = [15, 8.6, 15];

export function buildPsu(m: Materials): { group: Group; fan: Fan; screws: Group[] } {
  const group = new Group();
  const [w, h, d] = PSU;
  const b = new Builder();
  const shell = m.graphiteDark;
  b.slab(shell, [0, h - 0.12, 0], [w, h, d]);
  b.slab(shell, [0, 0.02, 0], [w, h, 0.12]);
  b.slab(shell, [0, 0.02, d - 0.12], [w, h, d]);
  b.slab(shell, [w - 0.12, 0.02, 0], [w, h, d]);
  const back = rectShape(0, 0.02, d, h, 0.05);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 13; col++) {
      const x = 0.9 + col * 0.62 + (row % 2) * 0.31;
      const y = 0.9 + row * 0.92;
      if (x < 8.9) back.holes.push(circleHole(x, y, 0.23));
    }
  }
  b.shape(shell, back, 0.12, [0.12, 0, 0], [0, -Math.PI / 2, 0]);
  b.slab(m.black, [-0.08, 4.4, 9.9], [0.5, 7.2, 13.9], { r: 0.08 });
  b.slab(m.blackSoft, [-0.1, 5, 10.5], [-0.06, 6.6, 13.3]);
  for (const z of [11.2, 11.9, 12.6])
    b.slab(m.steel, [-0.14, 5.55, z - 0.05], [-0.08, 6.05, z + 0.05]);
  b.slab(m.black, [-0.1, 1.6, 10.8], [0.4, 3.3, 12.8], { r: 0.06 });
  b.slab(m.sata, [-0.16, 2, 11.2], [-0.08, 2.9, 12.4], { r: 0.03, segments: 1 });

  const bottom = rectShape(0, -d, w, 0, 0.05);
  bottom.holes.push(circleHole(w / 2, -d / 2, 6.6));
  b.shape(shell, bottom, 0.12, [0, 0, 0], [-Math.PI / 2, 0, 0]);
  for (let i = 1; i <= 7; i++) {
    const ring = new Shape();
    ring.absarc(0, 0, i * 0.92 + 0.05, 0, Math.PI * 2, false);
    ring.holes.push(circleHole(0, 0, i * 0.92 - 0.05));
    b.shape(m.steel, ring, 0.07, [w / 2, -0.08, d / 2], [-Math.PI / 2, 0, 0]);
  }
  b.box(m.steel, [w / 2, -0.05, d / 2], [13, 0.07, 0.12]);
  b.box(m.steel, [w / 2, -0.05, d / 2], [0.12, 0.07, 13]);
  b.cyl(m.copper, [w / 2, -0.06, d / 2], 0.95, 0.1, 'y', 28);

  for (let i = 0; i < 5; i++) {
    b.slab(m.black, [w - 0.02, 5.2, 1 + i * 2.7], [w + 0.16, 6.4, 3.1 + i * 2.7]);
    b.slab(m.black, [w - 0.02, 2.4, 1 + i * 2.7], [w + 0.16, 3.6, 3.1 + i * 2.7]);
  }
  b.decal(m.psuLabel, [w / 2 + 0.4, h / 2, d + 0.006], [12, 4.8]);
  group.add(b.build('psu'));

  const rotor = fan(
    13,
    2.2,
    { frame: m.fanFrame, blade: m.fanBlade, hub: m.fanHub },
    { frame: false },
  );
  rotor.rotation.x = Math.PI / 2;
  rotor.position.set(w / 2, 1.4, d / 2);
  group.add(rotor);

  const screws = [
    [0.7, 0.8],
    [0.7, h - 0.7],
    [d - 0.7, h - 0.7],
    [d - 0.7, 0.8],
  ].map(([z, y]) => {
    const piece = screw(m, 0.36, 0.7);
    piece.rotation.y = -Math.PI / 2;
    piece.userData.home = [-0.32, y, z];
    group.add(piece);
    return piece;
  });
  return { group, fan: rotor, screws };
}

export function buildSsd(m: Materials): Group {
  const b = new Builder();
  b.box(m.graphite, [0, 0, 0.35], [7, 10, 0.68], { r: 0.12 });
  b.decal(m.ssdLabel, [0, 0.35, 0.697], [6, 8]);
  b.box(m.black, [-1.5, -4.98, 0.32], [1.5, 0.5, 0.4]);
  b.box(m.black, [0.9, -4.98, 0.32], [2.5, 0.5, 0.4]);
  b.box(m.gold, [-1.5, -5.24, 0.32], [1.1, 0.03, 0.1]);
  b.box(m.gold, [0.9, -5.24, 0.32], [2.1, 0.03, 0.1]);
  for (const x of [-3.75, 3.75]) {
    b.box(m.sheetDark, [x, 3, 0.1], [0.9, 1.4, 0.2], { r: 0.05, segments: 1 });
    b.box(m.sheetDark, [x, -3, 0.1], [0.9, 1.4, 0.2], { r: 0.05, segments: 1 });
    b.cyl(m.steel, [x, 3, 0.24], 0.24, 0.12, 'z', 14);
    b.cyl(m.steel, [x, -3, 0.24], 0.24, 0.12, 'z', 14);
  }
  return b.build('ssd');
}

export function buildPlug(
  m: Materials,
  size: Vec3,
  columns: number,
  latch: Vec3 | null,
  material = m.black,
): Group {
  const b = new Builder();
  b.box(material, [0, 0, 0], size, { r: 0.07, segments: 1 });
  for (let i = 1; i < columns; i++) {
    const step = Math.max(size[0], size[1]) / columns;
    const at = -Math.max(size[0], size[1]) / 2 + step * i;
    if (size[1] > size[0]) {
      b.box(m.graphiteDark, [0, at, 0], [size[0] + 0.02, 0.03, size[2] * 0.9]);
    } else {
      b.box(m.graphiteDark, [at, 0, 0], [0.03, size[1] + 0.02, size[2] * 0.9]);
    }
  }
  if (latch) b.box(material, latch, [0.34, 0.34, size[2] * 0.95], { r: 0.06, segments: 1 });
  return b.build('plug');
}

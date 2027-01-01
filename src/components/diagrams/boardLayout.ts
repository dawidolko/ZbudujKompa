/* Box: The geometry of an ATX motherboard, in the 420 x 520 drawing units of the diagram. Proportions follow the
   real 305 x 244 mm specification: 305 mm runs vertically along the rear I/O edge and 244 mm runs horizontally
   towards the front, the same orientation as the 3D board. The annotated diagram and the configurator's status
   board all draw from this one table, so they cannot disagree about where anything is.
   categoryRefs: Reference designators for each part of a build, as a board would print them. */
import type { PartCategory } from '@/lib/parts';

export type Box = { x: number; y: number; width: number; height: number };

export const board: Box = { x: 10, y: 10, width: 400, height: 500 };

export const zones = {
  io: { x: 16, y: 36, width: 40, height: 200 },
  eps: { x: 66, y: 18, width: 72, height: 24 },
  vrmSide: { x: 66, y: 70, width: 20, height: 110 },
  vrmTop: { x: 92, y: 52, width: 90, height: 16 },
  cpu: { x: 100, y: 80, width: 86, height: 86 },
  cpuDie: { x: 116, y: 96, width: 54, height: 54 },
  atx: { x: 372, y: 90, width: 26, height: 90 },
  m2Top: { x: 70, y: 250, width: 160, height: 10 },
  pcieMain: { x: 70, y: 290, width: 250, height: 16 },
  m2Lower: { x: 70, y: 330, width: 160, height: 10 },
  pcieShort: { x: 70, y: 360, width: 90, height: 14 },
  pcieLower: { x: 70, y: 410, width: 250, height: 16 },
  sata: { x: 372, y: 280, width: 26, height: 70 },
  panel: { x: 300, y: 470, width: 80, height: 24 },
} satisfies Record<string, Box>;

export const dimmSlots: Box[] = [0, 1, 2, 3].map((index) => ({
  x: 210 + index * 22,
  y: 50,
  width: 13,
  height: 150,
}));

export const categoryRefs: Record<PartCategory, string> = {
  cpu: 'U1',
  motherboard: 'MB1',
  ram: 'DIMM',
  gpu: 'PCIE1',
  storage: 'M2_1',
  cooler: 'FAN1',
  psu: 'J1',
  case: 'JFP1',
};

export const rect = ({ x, y, width, height }: Box) => ({ x, y, width, height });

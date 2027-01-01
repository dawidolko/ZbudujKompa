/* Layout: Where everything sits, in centimetres, for one set of options. The scene, the highlighted places and
   the labels all read this one table, so a marker cannot point somewhere the part does not go.
   Case space: x runs from the rear wall to the front, y up, z out of the motherboard tray towards the viewer.
   Board space: the origin is the top corner on the I/O side, x runs towards the front, y down is negative and
   z points away from the board. An ATX board is 24.4 cm wide and 30.5 cm tall in this space, with its slots at
   the 2.032 cm pitch of the standard.
   bench: The cardboard box the board lies on for the first steps.
   ssd: Centre of the 2.5-inch drive on the tray.
   depth: A 360 mm liquid cooler is 39.6 cm long, so with one selected the case deepens to 46.4 cm: 3.4 cm
   for the front fans and 3.4 cm at the rear so the radiator clears the rear exhaust fan even while sliding in. */
import type { BuildOptions, SocketKind } from '@/lib/build3d/options';

export type Vec3 = [number, number, number];
export type Vec2 = [number, number];

export const SLOT_PITCH = 2.032;
export const BOARD_Z = 0.86;
export const PCB = 0.16;

export type Layout = {
  socket: SocketKind;
  board: {
    w: number;
    h: number;
    cpu: Vec2;
    dimmX: number[];
    dimmY: Vec2;
    m2: Vec2;
    pcieY: number;
    pcieLowY: number | null;
    pcieShortY: number[];
    m2LowY: number | null;
    chipset: [number, number, number, number] | null;
    atxY: number;
    sataY: number;
    jfp: Vec2;
    ioY: Vec2;
    holes: Vec2[];
    centreHole: number;
  };
  box: {
    depth: number;
    height: number;
    shroud: number;
    shroudLength: number;
    boardX: number;
    boardTop: number;
    front: number;
    back: number;
    fans: number;
    ssd: Vec2;
  };
  bench: Vec3;
};

export function layoutFor(options: BuildOptions): Layout {
  const { formFactor } = options;
  const small = formFactor === 'Mini-ITX';
  const tall = formFactor === 'ATX';
  const w = small ? 17 : 24.4;
  const h = small ? 17 : tall ? 30.5 : 24.4;

  const holes: Vec2[] = small
    ? [
        [0.7, 1],
        [16.3, 1],
        [0.7, 16.4],
        [16.3, 16.4],
      ]
    : [1, 16.5, tall ? 29.2 : 23.2].flatMap((y) => [0.7, 16.4, 23.5].map((x): Vec2 => [x, y]));

  const shroud = 10.4;
  const gap = small ? 5.4 : 1.2;
  const height = shroud + gap + h + 4.8;
  const baseDepth = small ? 36 : tall ? 43 : 41;
  const depth = options.cooler === 'aio' && options.radiatorSize === 360 ? 46.4 : baseDepth;

  return {
    socket: options.socket,
    board: {
      w,
      h,
      cpu: small ? [7.9, 7.2] : [9.3, 7.7],
      dimmX: small ? [13.5, 14.5] : [14.9, 15.85, 16.8, 17.75],
      dimmY: small ? [1, 15] : [1.1, 15.1],
      m2: small ? [3.4, 13.3] : [4.4, 16.4],
      pcieY: small ? 16 : 19,
      pcieLowY: small ? null : tall ? 25.1 : 23,
      pcieShortY: small ? [] : tall ? [21.05, 28.9] : [21.05],
      m2LowY: tall ? 23 : null,
      chipset: small ? null : tall ? [15.2, 20.6, 21.6, 27.4] : [15.2, 18, 21.6, 22.2],
      atxY: small ? 7 : 9.6,
      sataY: small ? 12.4 : 19.6,
      jfp: small ? [14.9, 15.9] : [21.6, tall ? 29.7 : 23.7],
      ioY: small ? [1.8, 14.8] : [1.9, 15.4],
      holes,
      centreHole: small ? 2 : 4,
    },
    box: {
      depth,
      height,
      shroud,
      shroudLength: small ? 25 : 31,
      boardX: 0.35,
      boardTop: shroud + gap + h,
      front: 19.4,
      back: -2.8,
      fans: height > 36 && !small ? 3 : 2,
      ssd: [0.35 + w + (small ? 8.6 : 9.6), shroud + (small ? 11 : 12)],
    },
    bench: [-w - 15, 4.2, 8 - h / 2],
  };
}

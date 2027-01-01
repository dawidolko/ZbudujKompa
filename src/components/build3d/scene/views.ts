/* viewFor: Where the camera stands for each step: the point it looks at, the angle around the vertical axis,
   the height and the radius that has to fit in the frame. The angles are the ones from which the slot is
   open to the eye, so nothing has to be turned by hand to see the part go in.
   flat: Height over width of a view that is wider than it is tall. It lets a wide canvas come closer.
   overview: Bench and case together, for practice. finished: The whole build, for the free view. show: The build on its
   stand, with room around it for the parts to move out and back. */
import { Vector3 } from 'three';
import type { StepId } from '@/lib/build3d/steps';
import type { Rig } from './rig';
import { caseSpace } from './chassis';

export type View = { target: Vector3; az: number; el: number; r: number; flat?: number };
export type ViewId = StepId | 'overview' | 'finished' | 'show';

export function viewFor(id: ViewId, rig: Rig, explode: number): View {
  const { layout, options } = rig;
  const { board, box } = layout;
  const inCase = (x: number, y: number, z = 0) => new Vector3(...caseSpace(layout, [x, y], z));
  const middle = new Vector3(box.depth / 2, box.height / 2 - 1, 8);

  switch (id) {
    case 'cpu':
      return {
        target: rig.benchPoint(board.cpu[0] + 0.6, board.cpu[1] + 0.6, 3),
        az: -0.5,
        el: 0.72,
        r: 8.6,
      };
    case 'ram':
      return { target: rig.benchPoint(board.dimmX[0]! + 0.4, 9, 3.4), az: 0.62, el: 0.62, r: 11.5 };
    case 'm2':
      return {
        target: rig.benchPoint(board.m2[0] + 5, board.m2[1], 1.6),
        az: 0.38,
        el: 0.56,
        r: 8.4,
      };
    case 'paste':
      return options.cooler === 'aio'
        ? { target: inCase(board.cpu[0] + 1.4, board.cpu[1], 2), az: 0.5, el: 0.28, r: 8.5 }
        : { target: rig.benchPoint(board.cpu[0] + 1, board.cpu[1], 2.4), az: 0.42, el: 0.66, r: 8 };
    case 'cooler':
      return options.cooler === 'aio'
        ? {
            target: new Vector3(box.depth / 2 - 1, box.height - 13, 7),
            az: 0.42,
            el: 0.1,
            r: options.radiatorSize === 360 ? 25 : 21,
          }
        : {
            target: rig.benchPoint(board.cpu[0] + 2, board.cpu[1] + 2, 8),
            az: 0.68,
            el: 0.4,
            r: 16,
          };
    case 'case':
      return { target: middle, az: 0.58, el: 0.14, r: 28 };
    case 'motherboard':
      return {
        target: middle.clone().add(new Vector3(-9, -1, 0)),
        az: 0.24,
        el: 0.24,
        r: 33,
        flat: 0.88,
      };
    case 'front-panel':
      return {
        target: inCase(board.jfp[0] + 1, board.jfp[1] - 2.4, 1.5),
        az: 0.42,
        el: 0.32,
        r: 8.5,
      };
    case 'psu':
      return { target: new Vector3(12, 8, 12), az: 0.5, el: 0.2, r: 19 };
    case 'ssd':
      return { target: new Vector3(box.ssd[0] - 3, box.ssd[1] - 2, 3), az: 0.3, el: 0.16, r: 12.5 };
    case 'atx24':
      return { target: inCase(board.w + 0.6, board.atxY, 2.4), az: 0.62, el: 0.24, r: 8 };
    case 'eps':
      return { target: inCase(6, 2, 2.6), az: 0.2, el: 0.12, r: 7.4 };
    case 'gpu': {
      const target = new Vector3(16, box.boardTop - board.pcieY - 1, 9);
      return options.formFactor === 'Mini-ITX'
        ? { target, az: 0.82, el: 0.02, r: 21 }
        : { target, az: 0.5, el: 0.34, r: 21 };
    }
    case 'gpu-power':
      return {
        target: new Vector3(22, box.boardTop - board.pcieY - 3, 12),
        az: 0.5,
        el: 0.24,
        r: 12.5,
      };
    case 'check':
      return { target: middle, az: 0.42, el: 0.14, r: 26 };
    case 'overview':
      return {
        target: new Vector3((layout.bench[0] + box.depth) / 2 - 1, box.height / 2 - 5, 8),
        az: 0.1,
        el: 0.42,
        r: ((box.depth - layout.bench[0]) / 2 + 3) * 1.3,
        flat: 0.52,
      };
    case 'show':
      return {
        target: middle.clone().add(new Vector3(0, -4.3, explode * 9)),
        az: 0.52,
        el: 0.2,
        r: 33.5 + explode * 5,
      };
    case 'finished':
      return {
        target: middle.clone().add(new Vector3(0, 0, explode * 12)),
        az: 0.46,
        el: 0.2,
        r: 27 + explode * 9,
      };
  }
}

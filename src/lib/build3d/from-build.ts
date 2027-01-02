/* optionsFromBuild: Reads the scene options out of a build made in the configurator. A part that is missing or
   that the scene does not draw keeps its default.
   Separate from `options.ts` because it needs the whole parts catalogue. The page loads this file only when
   someone brings a saved build along.
   savedOptions: The same for the build kept on this device, or null when there is none. */
import { readSavedBuild } from '../parts/saved-build.ts';
import { resolveSelection } from '../parts/selection.ts';
import type { BuildSelection } from '../parts/types.ts';
import { defaultOptions, type BuildOptions, type SocketKind } from './options.ts';

function socketKind(socket: string): SocketKind {
  if (socket === 'am4') return 'AM4';
  if (socket.startsWith('lga')) return 'LGA';
  return 'AM5';
}

export function optionsFromBuild(selection: BuildSelection): BuildOptions {
  const { cpu, motherboard, cooler, gpu } = resolveSelection(selection);
  const options = { ...defaultOptions };
  if (motherboard?.category === 'motherboard') {
    options.formFactor = motherboard.formFactor;
    options.socket = socketKind(motherboard.socket);
  } else if (cpu?.category === 'cpu') {
    options.socket = socketKind(cpu.socket);
  }
  if (cooler?.category === 'cooler') {
    options.cooler = cooler.kind;
    if (cooler.kind === 'aio' && cooler.radiatorSize !== undefined) {
      options.radiatorSize = cooler.radiatorSize >= 360 ? 360 : 240;
    }
  }
  if (gpu?.category === 'gpu') {
    options.gpuLength = Math.min(34, Math.max(17, gpu.length / 10));
    options.gpuSlots = Math.min(3, Math.max(2, gpu.slots));
  }
  return options;
}

export function savedOptions(): BuildOptions | null {
  const saved = readSavedBuild();
  return saved ? optionsFromBuild(saved) : null;
}

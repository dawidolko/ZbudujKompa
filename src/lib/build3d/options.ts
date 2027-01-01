/* BuildOptions: What the 3D scene can be set to: the board size, the CPU socket kind, the kind of cooling,
   the radiator size for liquid cooling and the size of the graphics card. Everything else in the scene is the
   same for every build, because the page teaches where a part goes and not what a given model looks like.
   memorySlots: Mini-ITX boards have two memory slots, so the rule about slots 2 and 4 does not apply to them.
   parseQuery: The query of a link into the page: `krok` opens a step, `zestaw=moj` loads the saved build. */
export type FormFactor = 'ATX' | 'Micro-ATX' | 'Mini-ITX';
export type SocketKind = 'AM5' | 'AM4' | 'LGA';
export type CoolerKind = 'air' | 'aio';
export type RadiatorSize = 240 | 360;

export type BuildOptions = {
  formFactor: FormFactor;
  socket: SocketKind;
  cooler: CoolerKind;
  radiatorSize: RadiatorSize;
  gpuLength: number;
  gpuSlots: number;
};

export const formFactors: readonly FormFactor[] = ['ATX', 'Micro-ATX', 'Mini-ITX'];
export const socketKinds: readonly SocketKind[] = ['AM5', 'AM4', 'LGA'];
export const radiatorSizes: readonly RadiatorSize[] = [240, 360];

export const defaultOptions: BuildOptions = {
  formFactor: 'ATX',
  socket: 'AM5',
  cooler: 'air',
  radiatorSize: 240,
  gpuLength: 30,
  gpuSlots: 2.5,
};

export function memorySlots(options: BuildOptions): 2 | 4 {
  return options.formFactor === 'Mini-ITX' ? 2 : 4;
}

export function parseQuery(search: string): { step: string | null; savedBuild: boolean } {
  const params = new URLSearchParams(search);
  return { step: params.get('krok'), savedBuild: params.get('zestaw') === 'moj' };
}

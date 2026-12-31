/* PartId: Practice mode, where the person picks a part and its place themselves. The rules are plain data and
   pure functions, so they are the same with and without the 3D scene and can be tested without a browser.
   places: Everywhere a part can go, wrong answers included: the memory slots next to each other, the lower
   PCIe slot and the two 8-pin sockets that look alike.
   needs: What has to be in before a part, with the reason. The first unmet one is what the person is told.
   specific: Wrong pairs that teach something, each with its own explanation. Any other wrong pair says what the
   place is for.
   checkMove: Judges one move. A wrong place is reported before a wrong time, because it is the bigger mistake.
   score: A part counts as known when it went in at the first try.
   Record: The best result, kept in this browser only. */
import type { Localized } from '../types.ts';
import { defaultOptions, memorySlots, type BuildOptions } from './options.ts';
import { buildSteps, type StepId } from './steps.ts';

export type PartId = Exclude<StepId, 'check'>;

export type PlaceId =
  | 'socket'
  | 'dimm-pair'
  | 'dimm-adjacent'
  | 'm2-top'
  | 'cpu-lid'
  | 'tray'
  | 'standoffs'
  | 'jfp1'
  | 'psu-bay'
  | 'ssd-bay'
  | 'atx-header'
  | 'eps-header'
  | 'pcie-top'
  | 'pcie-low'
  | 'gpu-socket';

export const partNames: Record<PartId, Localized> = {
  cpu: { pl: 'Procesor', en: 'Processor' },
  ram: { pl: 'Dwa moduły RAM', en: 'Two memory modules' },
  m2: { pl: 'Dysk M.2 NVMe', en: 'M.2 NVMe drive' },
  paste: { pl: 'Pasta termoprzewodząca', en: 'Thermal paste' },
  cooler: { pl: 'Chłodzenie procesora', en: 'CPU cooler' },
  case: { pl: 'Kołki i osłona I/O', en: 'Standoffs and I/O shield' },
  motherboard: { pl: 'Płyta główna', en: 'Motherboard' },
  'front-panel': { pl: 'Przewody panelu przedniego', en: 'Front panel wires' },
  psu: { pl: 'Zasilacz', en: 'Power supply' },
  ssd: { pl: 'Dysk SATA 2,5 cala', en: '2.5-inch SATA drive' },
  atx24: { pl: 'Kabel ATX 24-pin', en: '24-pin ATX cable' },
  eps: { pl: 'Kabel CPU (EPS 8-pin)', en: 'CPU cable (EPS 8-pin)' },
  gpu: { pl: 'Karta graficzna', en: 'Graphics card' },
  'gpu-power': { pl: 'Kabel PCIe do karty', en: 'PCIe cable for the card' },
};

export const placeNames: Record<PlaceId, Localized> = {
  socket: { pl: 'Gniazdo na środku płyty', en: 'Socket in the middle of the board' },
  'dimm-pair': { pl: 'Sloty pamięci 2 i 4', en: 'Memory slots 2 and 4' },
  'dimm-adjacent': { pl: 'Sloty pamięci 1 i 2', en: 'Memory slots 1 and 2' },
  'm2-top': { pl: 'Górne gniazdo M.2', en: 'Top M.2 socket' },
  'cpu-lid': { pl: 'Pokrywa procesora', en: 'CPU lid' },
  tray: { pl: 'Otwory w tacy i okno z tyłu', en: 'Holes in the tray and the rear window' },
  standoffs: { pl: 'Kołki dystansowe na tacy', en: 'Standoffs on the tray' },
  jfp1: { pl: 'Blok pinów w rogu płyty', en: 'Pin block in the corner of the board' },
  'psu-bay': { pl: 'Komora na dole obudowy', en: 'Bay at the bottom of the case' },
  'ssd-bay': { pl: 'Uchwyt obok płyty', en: 'Mount next to the board' },
  'atx-header': { pl: 'Długie gniazdo na prawej krawędzi', en: 'Long socket on the right edge' },
  'eps-header': {
    pl: 'Gniazdo 8-pin w lewym górnym rogu',
    en: '8-pin socket in the top left corner',
  },
  'pcie-top': { pl: 'Górny slot PCIe x16', en: 'Top PCIe x16 slot' },
  'pcie-low': { pl: 'Dolny slot PCIe', en: 'Lower PCIe slot' },
  'gpu-socket': { pl: 'Gniazdo na krawędzi karty', en: 'Socket on the edge of the card' },
};

const bothSlots: Localized = { pl: 'Oba sloty pamięci', en: 'Both memory slots' };

export const correctPlace: Record<PartId, PlaceId> = {
  cpu: 'socket',
  ram: 'dimm-pair',
  m2: 'm2-top',
  paste: 'cpu-lid',
  cooler: 'cpu-lid',
  case: 'tray',
  motherboard: 'standoffs',
  'front-panel': 'jfp1',
  psu: 'psu-bay',
  ssd: 'ssd-bay',
  atx24: 'atx-header',
  eps: 'eps-header',
  gpu: 'pcie-top',
  'gpu-power': 'gpu-socket',
};

const allPlaces: PlaceId[] = [
  'socket',
  'cpu-lid',
  'dimm-adjacent',
  'dimm-pair',
  'm2-top',
  'eps-header',
  'atx-header',
  'pcie-top',
  'pcie-low',
  'jfp1',
  'tray',
  'standoffs',
  'ssd-bay',
  'psu-bay',
  'gpu-socket',
];

export function placesFor(options: BuildOptions): { id: PlaceId; label: Localized }[] {
  const small = memorySlots(options) === 2;
  return allPlaces
    .filter((id) => !(small && (id === 'dimm-adjacent' || id === 'pcie-low')))
    .map((id) => ({ id, label: small && id === 'dimm-pair' ? bothSlots : placeNames[id] }));
}

export function partsFor(options: BuildOptions = defaultOptions): PartId[] {
  return buildSteps(options)
    .map((step) => step.id)
    .filter((id): id is PartId => id !== 'check');
}

type Need = { part: PartId; why: Localized };

const pasteFirst: Need = {
  part: 'paste',
  why: {
    pl: 'Najpierw pasta. Bez niej między pokrywą procesora a podstawą chłodzenia zostaje powietrze. Pomijasz ją tylko wtedy, gdy producent nałożył pastę na podstawę.',
    en: 'Paste first. Without it, air stays between the CPU lid and the cooler base. You skip it only when the maker has already applied paste to the base.',
  },
};

const cpuFirst: Need = {
  part: 'cpu',
  why: {
    pl: 'Najpierw procesor. Pasta idzie na jego pokrywę, a gniazdo jest jeszcze puste.',
    en: 'The CPU first. Paste goes on its lid, and the socket is still empty.',
  },
};

const boardFirst = (part: Localized): Need => ({
  part: 'motherboard',
  why: {
    pl: `Najpierw przykręć płytę w obudowie. ${part.pl}`,
    en: `Screw the board into the case first. ${part.en}`,
  },
});

const psuFirst: Need = {
  part: 'psu',
  why: {
    pl: 'Najpierw zasilacz. Ten kabel wychodzi z niego.',
    en: 'The power supply first. This cable comes out of it.',
  },
};

const beforeBoard = (part: PartId, pl: string, en: string): Need => ({ part, why: { pl, en } });

const beforeCard = (part: PartId): Need => ({
  part,
  why: {
    pl: 'Podłącz najpierw kable i dysk przy płycie. Długa karta zasłania dolną część płyty i trudniej tam potem sięgnąć.',
    en: 'Connect the cables and the drive at the board first. A long card covers the lower part of the board and makes it harder to reach.',
  },
});

export function needsFor(part: PartId, options: BuildOptions): Need[] {
  switch (part) {
    case 'cpu':
    case 'ram':
    case 'm2':
    case 'case':
      return [];
    case 'paste':
      return options.cooler === 'aio'
        ? [
            cpuFirst,
            boardFirst({
              pl: 'Chłodnica AiO wisi w obudowie, więc pastę nakładasz tuż przed założeniem bloku.',
              en: 'The AiO radiator hangs in the case, so the paste goes on right before the block.',
            }),
          ]
        : [cpuFirst];
    case 'cooler':
      return options.cooler === 'aio'
        ? [
            {
              ...cpuFirst,
              why: {
                pl: 'Najpierw procesor, bo to jego chłodzisz.',
                en: 'The CPU first, it is what you are cooling.',
              },
            },
            boardFirst({
              pl: 'Chłodnica wisi pod górną ścianą obudowy, a węże mają ograniczoną długość.',
              en: 'The radiator hangs under the top of the case, and the tubes are only so long.',
            }),
            pasteFirst,
          ]
        : [
            {
              ...cpuFirst,
              why: {
                pl: 'Najpierw procesor, bo to jego chłodzisz.',
                en: 'The CPU first, it is what you are cooling.',
              },
            },
            pasteFirst,
          ];
    case 'motherboard': {
      const why = {
        pl: 'Najpierw kołki dystansowe i osłona I/O. Osłony nie dołożysz bez wykręcenia płyty, a bez kołków płyta dotyka metalu.',
        en: 'Standoffs and the I/O shield first. You cannot add the shield without taking the board out, and without standoffs the board touches metal.',
      };
      const outside = [
        beforeBoard(
          'cpu',
          'Najpierw włóż procesor. Dopóki płyta leży na pudełku, masz dostęp do gniazda z każdej strony.',
          'Fit the CPU first. While the board lies on its box, you can reach the socket from every side.',
        ),
        beforeBoard(
          'ram',
          'Najpierw pamięć. Trzeba ją mocno docisnąć, a na pudełku płyta jest podparta na całej powierzchni.',
          'Memory first. It needs a firm push, and on the box the board is supported all over.',
        ),
        beforeBoard(
          'm2',
          'Najpierw dysk M.2. Gdy płyta leży na stole, łatwiej trafić małą śrubką.',
          'The M.2 drive first. With the board on the table, the small screw is easier to place.',
        ),
      ];
      const cooler =
        options.cooler === 'air'
          ? [
              beforeBoard(
                'cooler',
                'Najpierw chłodzenie. Na wielu platformach jego płytkę mocuje się od spodu płyty, a po przykręceniu płyty tam nie sięgniesz.',
                'The cooler first. On many platforms its backplate goes on from behind the board, and you cannot reach that once the board is screwed in.',
              ),
            ]
          : [];
      return [...outside, ...cooler, { part: 'case', why }];
    }
    case 'front-panel':
      return [
        boardFirst({
          pl: 'Te przewody wychodzą z obudowy i sięgają do rogu płyty.',
          en: 'These wires come from the case and reach the corner of the board.',
        }),
      ];
    case 'psu':
      return [];
    case 'ssd':
      return [
        boardFirst({
          pl: 'Kabel danych dysku wpinasz do portu SATA na jej krawędzi.',
          en: 'The data cable of the drive goes to a SATA port on its edge.',
        }),
        {
          part: 'psu',
          why: {
            pl: 'Najpierw zasilacz. Dysk SATA potrzebuje też kabla zasilania.',
            en: 'The power supply first. A SATA drive needs a power cable as well.',
          },
        },
      ];
    case 'atx24':
    case 'eps':
      return [
        boardFirst({
          pl: 'Kabel prowadzisz za tacą obudowy i dopiero potem wpinasz w płytę.',
          en: 'The cable runs behind the case tray and only then plugs into the board.',
        }),
        psuFirst,
      ];
    case 'gpu':
      return [
        boardFirst({
          pl: 'Kartę przykręcasz śledziem do obudowy.',
          en: 'The bracket of the card is screwed to the case.',
        }),
        beforeCard('atx24'),
        beforeCard('eps'),
        beforeCard('front-panel'),
        beforeCard('ssd'),
      ];
    case 'gpu-power':
      return [
        {
          part: 'gpu',
          why: {
            pl: 'Najpierw karta w slocie. Kabel możesz przygotować wcześniej, ale wpinasz go dopiero po jej montażu.',
            en: 'The card in its slot first. You can route the cable earlier, but it is plugged in only after the card is fitted.',
          },
        },
        psuFirst,
      ];
  }
}

const specific: Partial<Record<`${PartId}>${PlaceId}`, Localized>> = {
  'ram>dimm-adjacent': {
    pl: 'Pasuje, ale dwa moduły obok siebie trafiają na ten sam kanał i pamięć traci połowę przepustowości. Użyj slotów 2 i 4, licząc od procesora.',
    en: 'It fits, but two modules side by side share one channel and the memory loses half its bandwidth. Use slots 2 and 4, counting from the CPU.',
  },
  'gpu>pcie-low': {
    pl: 'Karta tu wejdzie, ale dolny slot zwykle ma mniej linii. Górny jako jedyny jest połączony prosto z procesorem pełną liczbą linii.',
    en: 'The card fits here, but the lower slot usually has fewer lanes. Only the top one is wired straight to the CPU with the full number of lanes.',
  },
  'eps>gpu-socket': {
    pl: 'To kabel procesora. Ma osiem pinów jak wtyczka PCIe, ale to inne złącze i nie wolno go wciskać w kartę. Szukaj gniazda przy procesorze.',
    en: 'This is the CPU cable. It has eight pins like a PCIe plug, but it is a different connector and must not be forced into the card. Look for the socket near the CPU.',
  },
  'gpu-power>eps-header': {
    pl: 'To gniazdo zasila procesor i potrzebuje kabla EPS. Wtyczka PCIe wygląda podobnie, ale jest do karty graficznej.',
    en: 'This socket powers the CPU and needs the EPS cable. The PCIe plug looks similar, but it is for the graphics card.',
  },
  'paste>socket': {
    pl: 'Pasta nie może trafić do gniazda ani na styki. Jej miejsce jest na metalowej pokrywie procesora.',
    en: 'Paste must not get into the socket or onto the contacts. Its place is the metal lid of the CPU.',
  },
  'ssd>m2-top': {
    pl: 'Dysk 2,5 cala nie pasuje do gniazda M.2. Ma własny uchwyt w obudowie i dwa kable.',
    en: 'A 2.5-inch drive does not fit an M.2 socket. It has its own mount in the case and two cables.',
  },
  'm2>ssd-bay': {
    pl: 'Dysk M.2 nie potrzebuje uchwytu ani kabli. Wsuwasz go prosto w gniazdo na płycie.',
    en: 'An M.2 drive needs no mount and no cables. It slides straight into a socket on the board.',
  },
  'motherboard>tray': {
    pl: 'Płyta nie może leżeć na gołej tacy, bo metal zwarłby jej spód. Stoi na kołkach dystansowych.',
    en: 'The board must not lie on the bare tray, because the metal would short its underside. It stands on standoffs.',
  },
  'cooler>socket': {
    pl: 'Do gniazda idzie procesor. Chłodzenie stawiasz na jego pokrywie.',
    en: 'The CPU goes into the socket. The cooler stands on its lid.',
  },
};

export type MoveResult =
  { ok: true } | { ok: false; reason: 'place' | 'early'; message: Localized; needs?: PartId };

export function checkMove(
  part: PartId,
  place: PlaceId,
  done: ReadonlySet<StepId>,
  options: BuildOptions = defaultOptions,
): MoveResult {
  if (correctPlace[part] !== place) {
    const known = specific[`${part}>${place}`];
    if (known) return { ok: false, reason: 'place', message: known };
    const owner = partsFor(options).find((id) => correctPlace[id] === place);
    return {
      ok: false,
      reason: 'place',
      message: owner
        ? {
            pl: `${partNames[part].pl}: to nie to miejsce. Tu pasuje: ${lower(partNames[owner].pl)}.`,
            en: `${partNames[part].en}: this is not the place. It takes: ${lower(partNames[owner].en)}.`,
          }
        : {
            pl: `${partNames[part].pl}: to nie to miejsce.`,
            en: `${partNames[part].en}: this is not the place.`,
          },
    };
  }
  const missing = needsFor(part, options).find((need) => !done.has(need.part));
  if (missing) return { ok: false, reason: 'early', message: missing.why, needs: missing.part };
  return { ok: true };
}

function lower(text: string): string {
  return /^[A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźż]/.test(text) ? text[0]!.toLowerCase() + text.slice(1) : text;
}

export type Attempt = { part: PartId; ok: boolean };

export function score(attempts: readonly Attempt[]): { firstTry: number; mistakes: number } {
  const failed = new Set<PartId>();
  let firstTry = 0;
  let mistakes = 0;
  for (const attempt of attempts) {
    if (attempt.ok) {
      if (!failed.has(attempt.part)) firstTry += 1;
    } else {
      failed.add(attempt.part);
      mistakes += 1;
    }
  }
  return { firstTry, mistakes };
}

export const PRACTICE_STORAGE_KEY = 'zbudujkompa:build3d';

export type PracticeRecord = { best: number; total: number; runs: number };

export function parseRecord(raw: string | null): PracticeRecord | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<PracticeRecord> | null;
    const { best, total, runs } = data ?? {};
    if (![best, total, runs].every((value) => Number.isInteger(value) && Number(value) >= 0)) {
      return null;
    }
    return { best: best!, total: total!, runs: runs! };
  } catch {
    return null;
  }
}

export function updateRecord(
  record: PracticeRecord | null,
  firstTry: number,
  total: number,
): PracticeRecord {
  return {
    best: Math.max(record?.best ?? 0, firstTry),
    total,
    runs: (record?.runs ?? 0) + 1,
  };
}

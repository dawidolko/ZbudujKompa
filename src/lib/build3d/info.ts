/* partInfo: What the free view says about a part when it is picked, and the page that says more. Case fans and
   cables are not steps of their own, so they appear here only. */
import type { Localized } from '../types.ts';
import type { PartId, PlaceId } from './practice.ts';

export type InfoId =
  Exclude<PartId, 'paste' | 'front-panel' | 'atx24' | 'eps' | 'gpu-power'> | 'fans' | 'cables';

export type PartInfo = {
  id: InfoId;
  name: Localized;
  what: Localized;
  href: string;
  hash?: string;
  link: Localized;
  markers: PlaceId[];
};

const guide = (step: string) => ({ href: '/poradniki/assembly-step-by-step', hash: step });

export const partInfo: PartInfo[] = [
  {
    id: 'cpu',
    name: { pl: 'Procesor', en: 'Processor' },
    what: {
      pl: 'Wykonuje programy. Wchodzi w gniazdo na płycie, a jego podstawka decyduje o tym, jaka płyta i pamięć do niego pasują.',
      en: 'Runs the programs. It sits in a socket on the board, and that socket decides which boards and memory fit.',
    },
    ...guide('cpu'),
    link: { pl: 'Montaż procesora', en: 'Installing the CPU' },
    markers: ['socket'],
  },
  {
    id: 'cooler',
    name: { pl: 'Chłodzenie procesora', en: 'CPU cooler' },
    what: {
      pl: 'Odbiera ciepło z pokrywy procesora i oddaje je powietrzu. Wieża powietrzna musi zmieścić się na wysokość, a chłodnica wodna potrzebuje miejsca w obudowie.',
      en: 'Takes heat from the CPU lid and passes it to the air. An air tower has to fit in height, a liquid cooler needs room for its radiator.',
    },
    href: '/poradniki/choosing-cooling',
    link: { pl: 'Jak wybrać chłodzenie', en: 'How to choose a cooler' },
    markers: [],
  },
  {
    id: 'ram',
    name: { pl: 'Pamięć RAM', en: 'Memory' },
    what: {
      pl: 'Trzyma dane, na których procesor właśnie pracuje. Dwa moduły w slotach 2 i 4 pracują w dwóch kanałach.',
      en: 'Holds the data the CPU is working on. Two modules in slots 2 and 4 run in dual channel.',
    },
    ...guide('memory'),
    link: { pl: 'Montaż pamięci', en: 'Installing the memory' },
    markers: ['dimm-pair'],
  },
  {
    id: 'motherboard',
    name: { pl: 'Płyta główna', en: 'Motherboard' },
    what: {
      pl: 'Łączy wszystkie części. Stoi na kołkach dystansowych, a jej złącza wychodzą przez okno z tyłu obudowy.',
      en: 'Connects all the parts. It stands on standoffs, and its connectors come out through the window at the back of the case.',
    },
    ...guide('motherboard'),
    link: { pl: 'Montaż płyty', en: 'Mounting the motherboard' },
    markers: ['standoffs'],
  },
  {
    id: 'm2',
    name: { pl: 'Dysk M.2 NVMe', en: 'M.2 NVMe drive' },
    what: {
      pl: 'Szybki dysk na system i programy. Leży płasko na płycie, trzyma go jedna śrubka i nie potrzebuje żadnego kabla.',
      en: 'A fast drive for the system and programs. It lies flat on the board, held by one screw, and needs no cable.',
    },
    ...guide('storage'),
    link: { pl: 'Montaż dysku NVMe', en: 'Installing the NVMe drive' },
    markers: ['m2-top'],
  },
  {
    id: 'gpu',
    name: { pl: 'Karta graficzna', en: 'Graphics card' },
    what: {
      pl: 'Liczy obraz. Siedzi w górnym slocie PCIe x16 i to do niej podłączasz monitor.',
      en: 'Computes the picture. It sits in the top PCIe x16 slot, and the monitor plugs into it.',
    },
    ...guide('gpu'),
    link: { pl: 'Montaż karty', en: 'Installing the graphics card' },
    markers: ['pcie-top'],
  },
  {
    id: 'psu',
    name: { pl: 'Zasilacz', en: 'Power supply' },
    what: {
      pl: 'Zamienia prąd z gniazdka na napięcia dla części. Leży na dole obudowy i ma własny obieg powietrza.',
      en: 'Turns mains power into the voltages the parts need. It lies at the bottom of the case and has its own airflow.',
    },
    href: '/poradniki/choosing-psu',
    link: { pl: 'Dobór zasilacza', en: 'Choosing a power supply' },
    markers: ['psu-bay'],
  },
  {
    id: 'ssd',
    name: { pl: 'Dysk SATA 2,5 cala', en: '2.5-inch SATA drive' },
    what: {
      pl: 'Wolniejszy od NVMe, dobry na gry i pliki. Potrzebuje dwóch kabli: danych do płyty i zasilania z zasilacza.',
      en: 'Slower than NVMe, fine for games and files. It needs two cables: data to the board and power from the supply.',
    },
    href: '/podzespoly/storage',
    link: { pl: 'Dyski w katalogu', en: 'Drives in the catalogue' },
    markers: ['ssd-bay'],
  },
  {
    id: 'fans',
    name: { pl: 'Wentylatory obudowy', en: 'Case fans' },
    what: {
      pl: 'Przednie wciągają chłodne powietrze, tylny wyrzuca ciepłe. Lekka przewaga wciągania trzyma kurz na filtrach.',
      en: 'The front ones draw in cool air, the rear one pushes warm air out. Slightly more intake keeps dust on the filters.',
    },
    ...guide('case-prep'),
    link: { pl: 'Przepływ powietrza', en: 'Case airflow' },
    markers: [],
  },
  {
    id: 'cables',
    name: { pl: 'Kable', en: 'Cables' },
    what: {
      pl: 'ATX 24-pin zasila płytę, EPS procesor, osobny kabel kartę graficzną. Prowadzone za tacą nie zasłaniają przepływu powietrza.',
      en: 'The 24-pin ATX powers the board, EPS the CPU, a separate cable the graphics card. Routed behind the tray, they stay out of the airflow.',
    },
    href: '/poradniki/cable-management',
    link: { pl: 'Prowadzenie kabli', en: 'Cable management' },
    markers: ['atx-header', 'eps-header', 'gpu-socket', 'jfp1'],
  },
  {
    id: 'case',
    name: { pl: 'Obudowa', en: 'Case' },
    what: {
      pl: 'Trzyma części i prowadzi powietrze. Jej wymiary ograniczają wysokość chłodzenia i długość karty.',
      en: 'Holds the parts and guides the air. Its size limits the height of the cooler and the length of the card.',
    },
    ...guide('case-prep'),
    link: { pl: 'Przygotowanie obudowy', en: 'Preparing the case' },
    markers: [],
  },
];

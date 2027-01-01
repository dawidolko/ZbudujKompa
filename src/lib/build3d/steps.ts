/* StepId: The assembly as an ordered list of steps, in the words shown beside the 3D scene and in the text
   version of the page. The order and the facts follow the site's own guides (`guide` points at the exact
   step). A fact the guides do not hold comes from a manufacturer's page listed in `sources`.
   where, how, done, mistake: The four questions every step answers: where the part goes, how it is turned, how
   you know it is in, and what people get wrong.
   callouts: Labels pinned to points of the scene. `anchor` is a name the scene knows.
   diagram: The drawing that stands in for the scene when there is no WebGL.
   buildSteps: The steps for one set of options. A liquid cooler goes on after the board is in the case, since
   its radiator hangs from the case; an air cooler goes on before, while the back of the board can be reached.
   stepForGuide: The step of the scene that shows a given step of a guide, for the link from the guide.
   Mini-ITX boards have two memory slots, so their memory step says something else; AM4 is a pin-grid socket
   with a lever and no load frame, so its CPU step says so. */
import type { Localized } from '../types.ts';
import { defaultOptions, memorySlots, type BuildOptions, type RadiatorSize } from './options.ts';

export type StepId =
  | 'cpu'
  | 'ram'
  | 'm2'
  | 'paste'
  | 'cooler'
  | 'case'
  | 'motherboard'
  | 'front-panel'
  | 'psu'
  | 'ssd'
  | 'atx24'
  | 'eps'
  | 'gpu'
  | 'gpu-power'
  | 'check';

export type SourceId = 'msi' | 'corsair-cables' | 'corsair-psu' | 'noctua' | 'arctic' | 'seagate';

export type DiagramId = 'board' | 'panel' | 'airflow';

export type Callout = { anchor: string; text: Localized };

export type BuildStep = {
  id: StepId;
  title: Localized;
  where: Localized;
  how: Localized;
  done: Localized;
  mistake: Localized;
  guide: { slug: string; step: string };
  diagram: DiagramId;
  sources: SourceId[];
  callouts: Callout[];
};

export const sources: Record<SourceId, { label: Localized; url: string }> = {
  msi: {
    label: {
      pl: 'MSI: instrukcja płyty MAG B650 TOMAHAWK WIFI',
      en: 'MSI: MAG B650 TOMAHAWK WIFI board manual',
    },
    url: 'https://download-2.msi.com/archive/mnu_exe/mb/MAGB650TOMAHAWKWIFI.pdf',
  },
  'corsair-cables': {
    label: {
      pl: 'Corsair: który kabel zasilacza gdzie podłączyć',
      en: 'Corsair: which PSU cables go where',
    },
    url: 'https://www.corsair.com/us/en/explorer/diy-builder/power-supply-units/which-psu-cables-go-where/',
  },
  'corsair-psu': {
    label: { pl: 'Corsair: instrukcja zasilacza', en: 'Corsair: power supply manual' },
    url: 'https://assets.corsair.com/image/upload/corsairmedia/sys_master/productcontent/WW_Generic_PSU_Manual_WEB.pdf',
  },
  noctua: {
    label: {
      pl: 'Noctua: w którą stronę ustawić chłodzenie',
      en: 'Noctua: in which orientation to install a cooler',
    },
    url: 'https://www.noctua.at/en/support/faqs/in-which-orientation-should-noctua-coolers-be-installed',
  },
  arctic: {
    label: {
      pl: 'ARCTIC: montaż Liquid Freezer III Pro 240',
      en: 'ARCTIC: installing the Liquid Freezer III Pro 240',
    },
    url: 'https://support.arctic.de/liquid-freezer-III-pro-240',
  },
  seagate: {
    label: {
      pl: 'Seagate: jak zamontować dysk SSD SATA 2,5 cala',
      en: 'Seagate: how to install a 2.5-inch SATA SSD',
    },
    url: 'https://www.seagate.com/au/en/blog/how-to-install-a-2-5-sata-ssd/',
  },
};

const assembly = (step: string) => ({ slug: 'assembly-step-by-step', step });

const cpu: BuildStep = {
  id: 'cpu',
  title: { pl: 'Procesor', en: 'Processor' },
  where: {
    pl: 'Do gniazda procesora. Płyta główna leży jeszcze poza obudową, na pudełku, w którym przyszła.',
    en: 'Into the CPU socket. The motherboard is still outside the case, on the box it came in.',
  },
  how: {
    pl: 'Podnieś dźwignię i otwórz ramkę. Mały trójkąt na rogu procesora musi trafić na taki sam znak przy rogu gniazda. Trzymaj procesor za krawędzie i opuść go pionowo, bez przesuwania na boki.',
    en: 'Lift the lever and open the frame. The small triangle on one corner of the CPU has to meet the same mark at the corner of the socket. Hold the CPU by its edges and lower it straight down, without sliding it.',
  },
  done: {
    pl: 'Leży płasko i nie kołysze się przy delikatnym dotknięciu. Wtedy opuść ramkę i wciśnij dźwignię pod zaczep. Wyraźny opór jest normalny.',
    en: 'It lies flat and does not rock when you touch it gently. Then close the frame and press the lever under its tab. Firm resistance is normal.',
  },
  mistake: {
    pl: 'Kierowanie się napisem na pokrywie zamiast trójkątem. Drugi błąd to dotykanie styków: w AM5 i podstawkach Intela są w gnieździe, w AM4 na spodzie procesora.',
    en: 'Following the printing on the lid instead of the triangle. The other one is touching the contacts: on AM5 and Intel they are in the socket, on AM4 on the underside of the CPU.',
  },
  guide: assembly('cpu'),
  diagram: 'board',
  sources: [],
  callouts: [
    { anchor: 'cpu-triangle', text: { pl: 'trójkąt', en: 'triangle' } },
    { anchor: 'cpu-lever', text: { pl: 'dźwignia', en: 'lever' } },
  ],
};

const cpuAm4: BuildStep = {
  ...cpu,
  where: {
    pl: 'Do gniazda procesora AM4. Płyta główna leży jeszcze poza obudową, na pudełku, w którym przyszła.',
    en: 'Into the AM4 CPU socket. The motherboard is still outside the case, on the box it came in.',
  },
  how: {
    pl: 'Podnieś samą dźwignię do pionu. Mały złoty trójkąt na rogu procesora musi trafić na taki sam znak przy rogu gniazda. Trzymaj procesor za krawędzie i opuść go pionowo: wpada pod własnym ciężarem, bez nacisku.',
    en: 'Lift the lever straight up. The small gold triangle on one corner of the CPU has to meet the same mark at the corner of the socket. Hold the CPU by its edges and lower it straight down: it drops in by its own weight, without force.',
  },
  done: {
    pl: 'Procesor leży płasko na gnieździe i żaden róg nie odstaje. Wtedy opuść dźwignię z powrotem pod zaczep.',
    en: 'The CPU sits flat on the socket and no corner stands proud. Then lower the lever back under its tab.',
  },
  mistake: {
    pl: 'Dociskanie procesora na siłę i dotykanie spodu: w AM4 piny są na spodzie procesora i łatwo je wygiąć. Drugim błędem jest kierowanie się napisem na pokrywie zamiast trójkątem.',
    en: 'Forcing the CPU down or touching its underside: on AM4 the pins are on the underside of the CPU and bend easily. The other mistake is following the printing on the lid instead of the triangle.',
  },
};

const ramFour: BuildStep = {
  id: 'ram',
  title: { pl: 'Pamięć RAM', en: 'Memory' },
  where: {
    pl: 'Dwa moduły idą do slotów 2 i 4, licząc od procesora. W instrukcji płyty to zwykle A2 i B2.',
    en: 'Two modules go into slots 2 and 4, counting from the CPU. The board manual usually calls them A2 and B2.',
  },
  how: {
    pl: 'Otwórz zatrzaski. Wycięcie w dolnej krawędzi modułu nie leży na środku, więc pasuje tylko w jedną stronę. Ustaw je nad wypustką w slocie i dociśnij oba końce naraz.',
    en: 'Open the clips. The notch in the bottom edge of the module is off-centre, so it fits one way only. Line it up with the key in the slot and press both ends down at once.',
  },
  done: {
    pl: 'Zatrzaski zamykają się same i słychać kliknięcie. Złote styki znikają w slocie równo na całej długości.',
    en: 'The clips close on their own with a click. The gold contacts disappear into the slot evenly along the whole length.',
  },
  mistake: {
    pl: 'Dwa moduły obok siebie: trafiają na ten sam kanał i pamięć traci połowę przepustowości. Częsty jest też moduł wciśnięty tylko z jednej strony.',
    en: 'Two modules side by side: they share one channel and the memory loses half its bandwidth. A module pressed in at one end only is just as common.',
  },
  guide: assembly('memory'),
  diagram: 'board',
  sources: [],
  callouts: [
    { anchor: 'dimm-2', text: { pl: 'slot 2', en: 'slot 2' } },
    { anchor: 'dimm-4', text: { pl: 'slot 4', en: 'slot 4' } },
    { anchor: 'ram-notch', text: { pl: 'wycięcie', en: 'notch' } },
  ],
};

const ramTwo: BuildStep = {
  ...ramFour,
  where: {
    pl: 'Do obu slotów. Płyta Mini-ITX ma tylko dwa, więc dwa moduły zajmują oba i pracują w dwóch kanałach.',
    en: 'Into both slots. A Mini-ITX board has only two, so two modules fill them and run in dual channel.',
  },
  mistake: {
    pl: 'Moduł wciśnięty tylko z jednej strony: jeden koniec siedzi, drugi wystaje. To częsty powód braku obrazu przy pierwszym starcie.',
    en: 'A module pressed in at one end only: one side is seated, the other stands proud. It is a common reason for no picture on the first start.',
  },
  callouts: [
    { anchor: 'dimm-1', text: { pl: 'slot 1', en: 'slot 1' } },
    { anchor: 'dimm-2', text: { pl: 'slot 2', en: 'slot 2' } },
    { anchor: 'ram-notch', text: { pl: 'wycięcie', en: 'notch' } },
  ],
};

const m2: BuildStep = {
  id: 'm2',
  title: { pl: 'Dysk M.2 NVMe', en: 'M.2 NVMe drive' },
  where: {
    pl: 'Do górnego gniazda M.2, najbliżej procesora. Zrób to teraz, bo karta graficzna często je potem zasłania.',
    en: 'Into the top M.2 socket, nearest the CPU. Do it now, because the graphics card often covers it later.',
  },
  how: {
    pl: 'Wsuń dysk stykami w złącze pod kątem około 30 stopni, połóż go płasko i przykręć jedną małą śrubką. Jeśli gniazdo ma radiator, zdejmij go wcześniej i usuń folię z podkładki termicznej.',
    en: 'Slide the contacts into the connector at about 30 degrees, lay the drive flat and fix it with the one small screw. If the socket has a heatsink, take it off first and peel the film off its thermal pad.',
  },
  done: {
    pl: 'Dysk leży płasko, a złote styki są całe schowane w złączu.',
    en: 'The drive lies flat and its gold contacts are fully hidden in the connector.',
  },
  mistake: {
    pl: 'Folia zostawiona na podkładce radiatora, przez którą dysk się przegrzewa. Śrubki nie dokręcaj mocno: ma tylko trzymać dysk w dole.',
    en: 'Film left on the heatsink pad, which makes the drive run hot. Do not overtighten the screw: it only has to hold the drive down.',
  },
  guide: assembly('storage'),
  diagram: 'board',
  sources: [],
  callouts: [
    { anchor: 'm2-slot', text: { pl: 'złącze, 30°', en: 'connector, 30°' } },
    { anchor: 'm2-screw', text: { pl: 'śrubka', en: 'screw' } },
  ],
};

const paste: BuildStep = {
  id: 'paste',
  title: { pl: 'Pasta termoprzewodząca', en: 'Thermal paste' },
  where: {
    pl: 'Na środek metalowej pokrywy procesora. Nigdy do gniazda ani na płytę.',
    en: 'On the centre of the metal CPU lid. Never into the socket or onto the board.',
  },
  how: {
    pl: 'Wyciśnij kroplę wielkości ziarna grochu. Nie rozsmarowuj jej, bo wprowadzisz pęcherzyki powietrza. Zrobi to nacisk chłodzenia.',
    en: 'Squeeze out a pea-sized dot. Do not spread it, that traps air bubbles. The pressure of the cooler does it for you.',
  },
  done: {
    pl: 'Na środku pokrywy leży jedna kropla. Sprawdź też podstawę chłodzenia: jeśli ma pastę nałożoną fabrycznie, swojej nie dodawaj.',
    en: 'One dot sits in the middle of the lid. Check the cooler base too: if it comes with paste already applied, do not add your own.',
  },
  mistake: {
    pl: 'Za mało pasty szkodzi bardziej niż za dużo, bo zostają miejsca bez kontaktu. Podwójna warstwa na paście fabrycznej też pogarsza chłodzenie.',
    en: 'Too little paste is worse than too much, because it leaves areas without contact. A second layer over factory paste makes cooling worse as well.',
  },
  guide: { slug: 'thermal-paste', step: 'how-much' },
  diagram: 'board',
  sources: [],
  callouts: [{ anchor: 'paste-dot', text: { pl: 'ziarno grochu', en: 'pea-sized dot' } }],
};

const coolerAir: BuildStep = {
  id: 'cooler',
  title: { pl: 'Chłodzenie procesora', en: 'CPU cooler' },
  where: {
    pl: 'Na procesor. Śruby trafiają w cztery otwory wokół gniazda, a kabel wentylatora do złącza CPU_FAN.',
    en: 'On top of the CPU. The screws meet the four holes around the socket, and the fan cable goes to the CPU_FAN header.',
  },
  how: {
    pl: 'Zdejmij folię z podstawy. Ustaw wieżę tak, żeby wentylator dmuchał w stronę tylnego wentylatora obudowy. Śruby dokręcaj na zmianę, po trochu, jak koła w samochodzie.',
    en: 'Peel the film off the base. Turn the tower so that its fan blows towards the rear case fan. Tighten the screws alternately and a little at a time, like wheel nuts on a car.',
  },
  done: {
    pl: 'Wszystkie śruby doszły do oporu, chłodzenie stoi równo i się nie obraca. Kabel wentylatora siedzi w CPU_FAN.',
    en: 'All screws have reached their stop, the cooler stands level and does not turn. The fan cable is in CPU_FAN.',
  },
  mistake: {
    pl: 'Dokręcenie jednej strony do końca przed drugą: blok się przechyla i część pokrywy nie ma kontaktu. Drugi klasyk to folia zostawiona na podstawie.',
    en: 'Tightening one side fully before the other: the block tilts and part of the lid has no contact. The other classic is film left on the base.',
  },
  guide: assembly('cooler'),
  diagram: 'board',
  sources: ['noctua'],
  callouts: [
    { anchor: 'cooler-fan', text: { pl: 'powietrze w stronę tyłu', en: 'air towards the rear' } },
    { anchor: 'cpu-fan', text: { pl: 'CPU_FAN', en: 'CPU_FAN' } },
  ],
};

const coolerAio = (size: RadiatorSize): BuildStep => ({
  ...coolerAir,
  title: { pl: 'Chłodzenie wodne AiO', en: 'AiO liquid cooler' },
  where: {
    pl: `Chłodnica z wentylatorami pod górną ścianę obudowy, blok z pompą na procesor. Tu chłodnica ma ${size} mm.`,
    en: `The radiator with its fans under the top of the case, the pump block on the CPU. The radiator here is a ${size} mm one.`,
  },
  how: {
    pl: 'Sprawdź w instrukcji obudowy, gdzie mieści się chłodnica twojego rozmiaru. Zdejmij folię z podstawy bloku, postaw go równo na procesorze i dokręcaj śruby na zmianę, po trochu.',
    en: 'Check the case manual for where a radiator of your size fits. Peel the film off the block, set it level on the CPU and tighten the screws alternately, a little at a time.',
  },
  done: {
    pl: 'Blok stoi równo i nie daje się obrócić, a węże nie są załamane. Pompa jest wpięta w AIO_PUMP lub PUMP_FAN, wentylatory w CPU_FAN.',
    en: 'The block sits level and cannot be turned, and the tubes are not kinked. The pump is in AIO_PUMP or PUMP_FAN, the fans in CPU_FAN.',
  },
  mistake: {
    pl: 'Puste złącze CPU_FAN: wiele płyt sprawdza je przy starcie i bez obrotów nie uruchomi komputera. Kable wpinaj, zanim zasłoni je chłodnica.',
    en: 'An empty CPU_FAN header: many boards check it at startup and refuse to boot without a fan speed. Plug the cables in before the radiator covers the headers.',
  },
  sources: ['arctic'],
  callouts: [
    { anchor: 'radiator', text: { pl: 'chłodnica', en: 'radiator' } },
    { anchor: 'pump', text: { pl: 'blok z pompą', en: 'pump block' } },
  ],
});

const casePrep: BuildStep = {
  id: 'case',
  title: { pl: 'Kołki dystansowe i osłona I/O', en: 'Standoffs and I/O shield' },
  where: {
    pl: 'Kołki wkręcasz w tacę obudowy, a osłonę wejść-wyjść wciskasz od środka w prostokątne okno z tyłu.',
    en: 'The standoffs screw into the case tray, and the I/O shield presses from the inside into the rectangular window at the back.',
  },
  how: {
    pl: 'Kołków ma być dokładnie tyle, ile otworów w płycie, i w tych samych miejscach. Wiele płyt ma osłonę na stałe, wtedy ten element pomijasz.',
    en: 'There should be exactly as many standoffs as holes in the board, in the same places. Many boards have the shield fixed on, and then you skip it.',
  },
  done: {
    pl: 'Każdy otwór płyty ma pod sobą kołek i żaden kołek nie stoi w miejscu bez otworu. Osłona trzyma się równo z każdej strony.',
    en: 'Every hole in the board has a standoff under it, and no standoff sits where there is no hole. The shield holds evenly on every side.',
  },
  mistake: {
    pl: 'Zapomniana osłona I/O. To jedyny element, którego nie dołożysz bez wykręcenia płyty. Zbędny kołek może zewrzeć płytę.',
    en: 'A forgotten I/O shield. It is the only part you cannot add without taking the board out again. A spare standoff can short the board.',
  },
  guide: assembly('case-prep'),
  diagram: 'airflow',
  sources: [],
  callouts: [
    { anchor: 'standoff', text: { pl: 'kołek', en: 'standoff' } },
    { anchor: 'io-window', text: { pl: 'osłona I/O', en: 'I/O shield' } },
  ],
};

const motherboard: BuildStep = {
  id: 'motherboard',
  title: { pl: 'Płyta główna do obudowy', en: 'Motherboard into the case' },
  where: {
    pl: 'Na kołki dystansowe, złączami do okna z tyłu obudowy.',
    en: 'Onto the standoffs, with its connectors in the window at the back of the case.',
  },
  how: {
    pl: 'Wprowadź płytę lekko pochyloną: najpierw złącza w osłonę I/O, potem opuść ją płasko na kołki. Zacznij od środkowej śruby, a później wkręć pozostałe.',
    en: 'Bring the board in slightly tilted: first the connectors into the I/O shield, then lower it flat onto the standoffs. Start with the centre screw, then fit the rest.',
  },
  done: {
    pl: 'Złącza wystają równo przez osłonę, w każdym otworze widać kołek, a wkręcona płyta się nie rusza.',
    en: 'The connectors come evenly through the shield, you can see a standoff in every hole, and the board does not move once it is screwed in.',
  },
  mistake: {
    pl: 'Dokręcanie na siłę: laminat da się uszkodzić. Dokręcaj tylko do oporu.',
    en: 'Forcing the screws: the board laminate can be damaged. Tighten only until they stop.',
  },
  guide: assembly('motherboard'),
  diagram: 'board',
  sources: [],
  callouts: [
    { anchor: 'io-window', text: { pl: 'najpierw złącza', en: 'connectors first' } },
    { anchor: 'centre-screw', text: { pl: 'pierwsza śruba', en: 'first screw' } },
  ],
};

const frontPanel: BuildStep = {
  id: 'front-panel',
  title: { pl: 'Przewody panelu przedniego', en: 'Front panel wires' },
  where: {
    pl: 'Do małego bloku pinów w prawym dolnym rogu płyty. Bywa opisany JFP1, F_PANEL albo PANEL.',
    en: 'To the small pin block in the bottom right corner of the board. It may be marked JFP1, F_PANEL or PANEL.',
  },
  how: {
    pl: 'Górny rząd od lewej: dioda zasilania, potem przycisk zasilania. Dolny rząd: dioda dysku, potem reset. Diody mają plus i minus, przyciski można wpiąć dowolnie. Puste miejsce po pinie jest w prawym górnym rogu.',
    en: 'Top row from the left: power LED, then the power button. Bottom row: drive LED, then reset. The LEDs have a plus and a minus, the buttons fit either way round. The missing pin is in the top right corner.',
  },
  done: {
    pl: 'Każda wtyczka siedzi na swojej parze pinów i żaden pin nie zostaje obok. Po starcie przycisk działa, a dioda świeci.',
    en: 'Every plug sits on its own pair of pins and no pin is left beside it. After the first start the button works and the LED lights up.',
  },
  mistake: {
    pl: 'Przycisk zasilania na złej parze pinów: komputer nie reaguje, choć wszystko inne jest dobrze. Dokładny schemat ma instrukcja płyty.',
    en: 'The power button on the wrong pair of pins: the computer does nothing although the rest is right. The board manual has the exact diagram.',
  },
  guide: assembly('motherboard'),
  diagram: 'panel',
  sources: ['msi'],
  callouts: [{ anchor: 'jfp1', text: { pl: 'panel przedni', en: 'front panel' } }],
};

const psu: BuildStep = {
  id: 'psu',
  title: { pl: 'Zasilacz', en: 'Power supply' },
  where: {
    pl: 'Do komory na dole obudowy, gniazdem na kabel sieciowy do tyłu.',
    en: 'Into the bay at the bottom of the case, with the mains socket facing the back.',
  },
  how: {
    pl: 'Wentylatorem w dół, jeśli obudowa ma tam otwór i filtr. Zasilacz bierze wtedy chłodne powietrze spod obudowy. Przykręć go od tyłu śrubami z zestawu.',
    en: 'Fan down if the case has a vent and a filter there. The supply then draws cool air from under the case. Fix it from the back with the screws that came with it.',
  },
  done: {
    pl: 'Tył zasilacza przylega do ściany obudowy, a kratka wentylatora leży nad otworem w podłodze.',
    en: 'The back of the supply is flush with the case wall, and its fan grille sits over the vent in the floor.',
  },
  mistake: {
    pl: 'Użycie kabli modularnych z innego zasilacza. Nie są znormalizowane, nawet w obrębie jednej marki, i mogą zniszczyć części.',
    en: 'Using modular cables from another power supply. They are not standardised, not even within one brand, and can destroy parts.',
  },
  guide: assembly('psu'),
  diagram: 'airflow',
  sources: ['corsair-psu'],
  callouts: [
    { anchor: 'psu-fan', text: { pl: 'wentylator w dół', en: 'fan down' } },
    { anchor: 'psu-rear', text: { pl: 'gniazdo do tyłu', en: 'socket to the back' } },
  ],
};

const ssd: BuildStep = {
  id: 'ssd',
  title: { pl: 'Dysk SATA 2,5 cala', en: '2.5-inch SATA drive' },
  where: {
    pl: 'Na uchwyt w obudowie. Kabel danych idzie do portu SATA na krawędzi płyty, a zasilanie z zasilacza. Masz tylko dysk M.2? Pomiń ten krok.',
    en: 'On its mount in the case. The data cable goes to a SATA port on the edge of the board, the power comes from the power supply. Only have an M.2 drive? Skip this step.',
  },
  how: {
    pl: 'Obie wtyczki mają kształt litery L i wchodzą tylko w jedną stronę: węższa to dane, szersza to zasilanie. Kabla danych nie załamuj pod kątem prostym.',
    en: 'Both plugs are L-shaped and go in one way only: the narrow one is data, the wide one is power. Do not fold the data cable at a right angle.',
  },
  done: {
    pl: 'Dysk jest przykręcony, a obie wtyczki dochodzą do końca i nie wypadają po lekkim pociągnięciu.',
    en: 'The drive is screwed down, and both plugs are fully in and do not fall out when pulled lightly.',
  },
  mistake: {
    pl: 'Podłączenie samego kabla danych. Dysk SATA potrzebuje dwóch kabli. Sprawdź też, czy dysk M.2 nie wyłącza wybranego portu SATA: tabelę ma instrukcja płyty.',
    en: 'Connecting the data cable alone. A SATA drive needs two cables. Also check that the M.2 drive does not disable the SATA port you chose: the board manual has the table.',
  },
  guide: assembly('storage'),
  diagram: 'board',
  sources: ['seagate', 'msi', 'corsair-cables'],
  callouts: [
    { anchor: 'sata-port', text: { pl: 'port SATA', en: 'SATA port' } },
    { anchor: 'ssd-plugs', text: { pl: 'dane i zasilanie', en: 'data and power' } },
  ],
};

const atx24: BuildStep = {
  id: 'atx24',
  title: { pl: 'Kabel ATX 24-pin', en: '24-pin ATX cable' },
  where: {
    pl: 'Do długiego gniazda na prawej krawędzi płyty. To główne zasilanie płyty.',
    en: 'To the long socket on the right edge of the board. It is the main power for the board.',
  },
  how: {
    pl: 'Najpierw przełóż kabel za tacą i wyciągnij go przez otwór obok gniazda. Zatrzask wtyczki ma być po stronie zaczepu gniazda. Wciskaj prosto.',
    en: 'First route the cable behind the tray and bring it out through the opening next to the socket. The latch of the plug goes on the side with the tab. Push it straight in.',
  },
  done: {
    pl: 'Zatrzask zaskakuje za zaczep, a wtyczka nie wychodzi bez jego naciśnięcia.',
    en: 'The latch snaps over the tab, and the plug does not come out unless you press it.',
  },
  mistake: {
    pl: 'Wtyczka wciśnięta do połowy. Stawia duży opór, więc podeprzyj krawędź płyty palcami i dociśnij do końca.',
    en: 'A plug pushed only halfway. It takes real force, so support the edge of the board with your fingers and press it all the way.',
  },
  guide: assembly('psu'),
  diagram: 'board',
  sources: ['corsair-cables'],
  callouts: [{ anchor: 'atx', text: { pl: 'ATX 24-pin', en: 'ATX 24-pin' } }],
};

const eps: BuildStep = {
  id: 'eps',
  title: { pl: 'Kabel EPS 8-pin procesora', en: '8-pin EPS CPU cable' },
  where: {
    pl: 'Do gniazda w lewym górnym rogu płyty, opisanego zwykle CPU_PWR albo EPS.',
    en: 'To the socket in the top left corner of the board, usually marked CPU_PWR or EPS.',
  },
  how: {
    pl: 'Przeprowadź kabel za tacą do otworu nad płytą. Szukaj wtyczki opisanej CPU, często dzielonej 4+4. Wtyczka PCIe do karty graficznej wygląda podobnie, ale to inne złącze.',
    en: 'Route the cable behind the tray to the opening above the board. Look for the plug marked CPU, often split 4+4. The PCIe plug for the graphics card looks similar, but it is a different connector.',
  },
  done: {
    pl: 'Zatrzask zaskoczył, a obie połówki 4+4 siedzą równo. Jeśli płyta ma dwa gniazda EPS, pierwsze jest obowiązkowe.',
    en: 'The latch has snapped in and both 4+4 halves sit level. If the board has two EPS sockets, the first one is mandatory.',
  },
  mistake: {
    pl: 'Pominięcie tego kabla. To najczęściej zapominane połączenie, a bez niego komputer w ogóle nie ruszy.',
    en: 'Leaving this cable out. It is the connection people forget most, and without it the computer will not start at all.',
  },
  guide: assembly('psu'),
  diagram: 'board',
  sources: ['corsair-cables'],
  callouts: [{ anchor: 'eps', text: { pl: 'EPS 8-pin', en: 'EPS 8-pin' } }],
};

const gpu: BuildStep = {
  id: 'gpu',
  title: { pl: 'Karta graficzna', en: 'Graphics card' },
  where: {
    pl: 'Do górnego długiego slotu PCIe x16, najbliżej procesora. Tylko on ma pełną liczbę linii prosto z procesora.',
    en: 'Into the top long PCIe x16 slot, nearest the CPU. It is the only one with the full number of lanes straight from the CPU.',
  },
  how: {
    pl: 'Wykręć zaślepki z tyłu obudowy na wysokości karty. Ustaw kartę wentylatorami w dół, złączami obrazu do tyłu, i wciśnij ją prosto w slot.',
    en: 'Remove the blanking plates at the back of the case level with the card. Hold the card with its fans down and its display outputs to the back, and press it straight into the slot.',
  },
  done: {
    pl: 'Zatrzask na końcu slotu klika, a śledź karty leży na ramie obudowy. Przykręć go śrubami po zaślepkach.',
    en: 'The latch at the end of the slot clicks, and the card bracket rests on the case frame. Fix it with the screws from the blanking plates.',
  },
  mistake: {
    pl: 'Wybór dolnego slotu, który zwykle ma mniej linii. Jeśli ciężka karta wyraźnie się ugina, dołóż podpórkę.',
    en: 'Picking the lower slot, which usually has fewer lanes. If a heavy card visibly sags, add a support bracket.',
  },
  guide: assembly('gpu'),
  diagram: 'board',
  sources: [],
  callouts: [
    { anchor: 'pcie-latch', text: { pl: 'zatrzask', en: 'latch' } },
    { anchor: 'gpu-bracket', text: { pl: 'śledź', en: 'bracket' } },
  ],
};

const gpuPower: BuildStep = {
  id: 'gpu-power',
  title: { pl: 'Zasilanie karty graficznej', en: 'Graphics card power' },
  where: {
    pl: 'Do gniazda na krawędzi karty. Zależnie od modelu to 12V-2x6 albo jedno lub kilka gniazd 8-pin PCIe.',
    en: 'To the socket on the edge of the card. Depending on the model it is a 12V-2x6 or one or more 8-pin PCIe sockets.',
  },
  how: {
    pl: 'Wciśnij wtyczkę prosto, aż kliknie, i nie zaginaj kabla ostro tuż przy niej. Przy gniazdach 8-pin użyj osobnego kabla do każdego.',
    en: 'Push the plug straight in until it clicks, and do not bend the cable sharply right next to it. With 8-pin sockets, use a separate cable for each.',
  },
  done: {
    pl: 'Oglądana z boku wtyczka nie ma szczeliny z żadnej strony.',
    en: 'Seen from the side, there is no gap between plug and socket at either end.',
  },
  mistake: {
    pl: 'Niedociśnięta albo naprężona na boki wtyczka 12V-2x6, która potrafi się przegrzać. Kabel CPU (EPS) tu nie pasuje, mimo że też ma osiem pinów.',
    en: 'A 12V-2x6 plug that is not fully in or is pulled sideways, which can overheat. The CPU (EPS) cable does not belong here, although it also has eight pins.',
  },
  guide: assembly('gpu'),
  diagram: 'board',
  sources: ['corsair-cables'],
  callouts: [{ anchor: 'gpu-power', text: { pl: 'zasilanie karty', en: 'card power' } }],
};

const check: BuildStep = {
  id: 'check',
  title: { pl: 'Kontrola przed startem', en: 'Check before the first start' },
  where: {
    pl: 'Przejdź po kolei: ATX 24-pin, EPS procesora, zasilanie karty, wentylator w CPU_FAN, pamięć, zatrzaski.',
    en: 'Go through the list: 24-pin ATX, CPU EPS, graphics card power, the fan in CPU_FAN, the memory, the latches.',
  },
  how: {
    pl: 'Monitor podłącz do karty graficznej, nie do płyty. Boczny panel zostaw na razie zdjęty, żeby mieć dostęp, gdy coś trzeba poprawić.',
    en: 'Connect the monitor to the graphics card, not to the board. Leave the side panel off for now, so you can still reach everything.',
  },
  done: {
    pl: 'Po włączeniu widać logo producenta płyty albo ekran BIOS-u. Z pamięcią DDR5 pierwszy start potrafi trwać minutę lub dłużej z czarnym ekranem.',
    en: 'After switching on you see the board maker logo or the BIOS screen. With DDR5 the first start can take a minute or more with a black screen.',
  },
  mistake: {
    pl: 'Kabel w płaszczyźnie łopatek wentylatora, który stuka przy pierwszym starcie, oraz wyłączony przełącznik z tyłu zasilacza.',
    en: 'A cable in the path of the fan blades, which ticks on the first start, and the switch at the back of the power supply left off.',
  },
  guide: assembly('final-check'),
  diagram: 'airflow',
  sources: [],
  callouts: [
    { anchor: 'atx', text: { pl: 'ATX', en: 'ATX' } },
    { anchor: 'eps', text: { pl: 'EPS', en: 'EPS' } },
    { anchor: 'gpu-power', text: { pl: 'karta', en: 'card' } },
    { anchor: 'dimm-2', text: { pl: 'RAM', en: 'RAM' } },
  ],
};

export function buildSteps(options: BuildOptions = defaultOptions): BuildStep[] {
  const processor = options.socket === 'AM4' ? cpuAm4 : cpu;
  const ram = memorySlots(options) === 2 ? ramTwo : ramFour;
  const inCase = [frontPanel, psu, ssd, atx24, eps, gpu, gpuPower, check];
  return options.cooler === 'aio'
    ? [processor, ram, m2, casePrep, motherboard, paste, coolerAio(options.radiatorSize), ...inCase]
    : [processor, ram, m2, paste, coolerAir, casePrep, motherboard, ...inCase];
}

export function stepForGuide(slug: string, step: string): StepId | null {
  return (
    buildSteps().find((item) => item.guide.slug === slug && item.guide.step === step)?.id ?? null
  );
}

/* MotherboardMap: Annotated map of an ATX motherboard. The spatial relationships a builder needs — memory to the
   right of the socket, the primary PCIe slot nearest the CPU, the front panel block bottom right — are
   genuinely where the drawing puts them, because `boardLayout` follows the ATX specification.
   The rectangle is sized for the longest label across both languages, so a translation cannot overflow its
   own shape.
   The label sits above the heatsink rather than inside it: "Sekcja zasilania" would not fit within the shape
   at any readable size.
   Numbered, because the ordering is the point. */
import {
  Diagram,
  accent,
  fillMuted,
  fillSurface,
  stroke,
  strokeSubtle,
  textMuted,
  textPrimary,
} from './Diagram';
import { board, dimmSlots, rect, zones } from './boardLayout';
import type { Locale } from '@/i18n/config';

const copy = {
  pl: {
    title: 'Rozmieszczenie elementów na płycie ATX',
    caption:
      'Widok z góry na typową płytę ATX. Tylna krawędź ze złączami I/O jest po lewej (305 mm w pionie); 244 mm biegnie w prawo, ku przodowi obudowy. U góry po lewej: gniazdo EPS 8-pin zasilające procesor. Na środku po lewej gniazdo procesora, otoczone sekcją zasilania z radiatorami. Po prawej od procesora cztery sloty pamięci — dwa moduły montuje się w drugim i czwartym, licząc od procesora. Przy prawej krawędzi gniazdo ATX 24-pin. Poniżej gniazda PCIe: najdłuższy górny prowadzi bezpośrednio do procesora i jest przeznaczony na kartę graficzną. Między slotami PCIe znajdują się gniazda M.2 na dyski NVMe. W prawym dolnym rogu blok pinów panelu przedniego.',
    labels: {
      eps: 'EPS 8-pin',
      cpu: 'Gniazdo CPU',
      vrm: 'Sekcja zasilania',
      ram: 'Sloty pamięci',
      ramHint: 'użyj 2 i 4',
      atx: 'ATX 24-pin',
      pcie1: 'PCIe x16 — karta graficzna',
      pcie2: 'PCIe x1',
      m2: 'M.2 (NVMe)',
      panel: 'Panel przedni',
      io: 'Złącza tylne',
      sata: 'SATA',
    },
  },
  en: {
    title: 'Component layout on an ATX motherboard',
    caption:
      'Top-down view of a typical ATX board. The rear I/O edge is on the left (305 mm vertical); 244 mm runs right, toward the front of the case. Top left: the 8-pin EPS connector that powers the CPU. Centre-left, the CPU socket surrounded by the power delivery section and its heatsinks. To the right of the CPU, four memory slots — with two modules, fit them in the second and fourth counting from the CPU. Along the right edge, the 24-pin ATX connector. Below are the PCIe slots: the long top one is wired directly to the CPU and takes the graphics card. Between the PCIe slots sit the M.2 sockets for NVMe drives. The front panel pin block is in the bottom right corner.',
    labels: {
      eps: 'EPS 8-pin',
      cpu: 'CPU socket',
      vrm: 'Power delivery',
      ram: 'Memory slots',
      ramHint: 'use 2 and 4',
      atx: 'ATX 24-pin',
      pcie1: 'PCIe x16 — graphics card',
      pcie2: 'PCIe x1',
      m2: 'M.2 (NVMe)',
      panel: 'Front panel',
      io: 'Rear I/O',
      sata: 'SATA',
    },
  },
};

export function MotherboardMap({ locale }: { locale: Locale }) {
  const text = copy[locale];
  const l = text.labels;

  return (
    <Diagram title={text.title} caption={text.caption}>
      <svg viewBox="0 0 420 520" className="h-auto w-full" role="img" aria-label={text.caption}>
        <rect {...rect(board)} rx="6" fill={fillSurface} stroke={stroke} strokeWidth="2" />

        <rect {...rect(zones.io)} rx="3" fill={fillMuted} stroke={strokeSubtle} />
        <text
          x="36"
          y="136"
          fill={textMuted}
          fontSize="12"
          textAnchor="middle"
          dominantBaseline="central"
          transform="rotate(-90 36 136)"
        >
          {l.io}
        </text>

        <rect {...rect(zones.eps)} rx="2" fill={fillMuted} stroke={accent} strokeWidth="2" />
        <text x="102" y="34" fill={textPrimary} fontSize="11" textAnchor="middle" fontWeight="600">
          {l.eps}
        </text>

        <rect {...rect(zones.vrmSide)} rx="2" fill={fillMuted} stroke={strokeSubtle} />
        <rect {...rect(zones.vrmTop)} rx="2" fill={fillMuted} stroke={strokeSubtle} />
        <text x="137" y="63.5" fill={textMuted} fontSize="10" textAnchor="middle">
          {l.vrm}
        </text>

        <rect {...rect(zones.cpu)} rx="4" fill={fillMuted} stroke={accent} strokeWidth="2.5" />
        <rect {...rect(zones.cpuDie)} rx="2" fill={fillSurface} stroke={strokeSubtle} />
        <text x="143" y="128" fill={textPrimary} fontSize="12" textAnchor="middle" fontWeight="700">
          {l.cpu}
        </text>

        {dimmSlots.map((slot, index) => {
          const populated = index === 1 || index === 3;
          return (
            <g key={slot.x}>
              <rect
                {...rect(slot)}
                rx="2"
                fill={populated ? accent : fillMuted}
                stroke={populated ? accent : strokeSubtle}
                strokeWidth={populated ? 2 : 1}
                opacity={populated ? 0.9 : 1}
              />
              <text x={slot.x + 6.5} y="214" fill={textMuted} fontSize="11" textAnchor="middle">
                {index + 1}
              </text>
            </g>
          );
        })}
        <text x="243" y="42" fill={textPrimary} fontSize="12" textAnchor="middle" fontWeight="600">
          {l.ram}
        </text>
        <text x="243" y="232" fill={accent} fontSize="11" textAnchor="middle" fontWeight="600">
          {l.ramHint}
        </text>

        <rect {...rect(zones.atx)} rx="2" fill={fillMuted} stroke={accent} strokeWidth="2" />
        <text
          x="385"
          y="135"
          fill={textPrimary}
          fontSize="11"
          textAnchor="middle"
          dominantBaseline="central"
          fontWeight="600"
          transform="rotate(90 385 135)"
        >
          {l.atx}
        </text>

        <rect
          {...rect(zones.pcieMain)}
          rx="2"
          fill={accent}
          stroke={accent}
          strokeWidth="2"
          opacity="0.9"
        />
        <text x="195" y="282" fill={textPrimary} fontSize="12" textAnchor="middle" fontWeight="600">
          {l.pcie1}
        </text>

        <rect {...rect(zones.m2Top)} rx="2" fill={fillMuted} stroke={strokeSubtle} />
        <text x="150" y="244" fill={textMuted} fontSize="11" textAnchor="middle">
          {l.m2}
        </text>
        <rect {...rect(zones.m2Lower)} rx="2" fill={fillMuted} stroke={strokeSubtle} />

        <rect {...rect(zones.pcieShort)} rx="2" fill={fillMuted} stroke={strokeSubtle} />
        <text x="115" y="390" fill={textMuted} fontSize="11" textAnchor="middle">
          {l.pcie2}
        </text>
        <rect {...rect(zones.pcieLower)} rx="2" fill={fillMuted} stroke={strokeSubtle} />

        <rect {...rect(zones.sata)} rx="2" fill={fillMuted} stroke={strokeSubtle} />
        <text
          x="385"
          y="315"
          fill={textMuted}
          fontSize="11"
          textAnchor="middle"
          dominantBaseline="central"
          transform="rotate(90 385 315)"
        >
          {l.sata}
        </text>

        <rect {...rect(zones.panel)} rx="2" fill={fillMuted} stroke={accent} strokeWidth="2" />
        <text x="340" y="464" fill={textPrimary} fontSize="11" textAnchor="middle" fontWeight="600">
          {l.panel}
        </text>
      </svg>
    </Diagram>
  );
}

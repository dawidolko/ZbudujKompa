/* FrontPanelPins: The front panel header, drawn pin by pin. This is the step people get wrong most often, and no
   amount of prose substitutes for seeing which pin is which. The layout is the near-universal Intel front
   panel standard that virtually every consumer board follows.
   Both LEDs start a row and both buttons follow them: power on top, drive and reset below. Checked against the
   JFP1 table of the MSI MAG B650 TOMAHAWK WIFI manual.
   Legend, so the colour coding is explained rather than assumed */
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
import type { Locale } from '@/i18n/config';

const copy = {
  pl: {
    title: 'Blok pinów panelu przedniego',
    caption:
      'Standardowy układ 9 pinów. Górny rząd, od lewej: dioda zasilania plus, dioda zasilania minus, przycisk zasilania (dwa piny). Dolny rząd: dioda dysku plus, dioda dysku minus, przycisk reset (dwa piny) i jeden pin zarezerwowany. Diody mają biegunowość: kabel z kolorowym przewodem to plus. Przyciski biegunowości nie mają, więc można je wpiąć w dowolną stronę. Brakujący pin w prawym górnym rogu to klucz, który pokazuje właściwą orientację.',
    polarity: 'Diody: biegunowość ma znaczenie',
    noPolarity: 'Przyciski: dowolna strona',
    labels: {
      powerLed: 'POWER LED',
      hddLed: 'HDD LED',
      powerSw: 'POWER SW',
      resetSw: 'RESET SW',
      plus: '+',
      minus: '−',
      key: 'klucz',
    },
  },
  en: {
    title: 'Front panel pin block',
    caption:
      'The standard 9-pin arrangement. Top row, left to right: power LED positive, power LED negative, power button (two pins). Bottom row: drive LED positive, drive LED negative, reset button (two pins) and one reserved pin. LEDs are polarised: the lead with the coloured wire is positive. The buttons are not polarised, so either orientation works. The missing pin in the top right corner is the key that shows the correct orientation.',
    polarity: 'LEDs: polarity matters',
    noPolarity: 'Buttons: either way round',
    labels: {
      powerLed: 'POWER LED',
      hddLed: 'HDD LED',
      powerSw: 'POWER SW',
      resetSw: 'RESET SW',
      plus: '+',
      minus: '−',
      key: 'key',
    },
  },
};

export function FrontPanelPins({ locale }: { locale: Locale }) {
  const text = copy[locale];
  const l = text.labels;

  const pin = (index: number, y: number, led: boolean) => (
    <circle
      key={`${index}-${y}`}
      cx={90 + index * 60}
      cy={y}
      r="7"
      fill={led ? accent : fillMuted}
      stroke={led ? accent : strokeSubtle}
      strokeWidth="1.5"
    />
  );

  const pair = (index: number, side: 'above' | 'below', label: string) => {
    const x = 90 + index * 60;
    const [tick, line, base] = side === 'above' ? [46, 38, 30] : [170, 178, 194];
    return (
      <g key={label}>
        <path
          d={`M${x - 12} ${tick} L${x - 12} ${line} L${x + 72} ${line} L${x + 72} ${tick}`}
          fill="none"
          stroke={strokeSubtle}
          strokeWidth="1.5"
        />
        <text
          x={x + 30}
          y={base}
          fill={textPrimary}
          fontSize="11"
          textAnchor="middle"
          fontWeight="600"
        >
          {label}
        </text>
      </g>
    );
  };

  const sign = (index: number, y: number, positive: boolean) => (
    <text
      key={`${index}-${y}`}
      x={90 + index * 60}
      y={y}
      fill={positive ? accent : textMuted}
      fontSize="14"
      textAnchor="middle"
      fontWeight="700"
    >
      {positive ? l.plus : l.minus}
    </text>
  );

  return (
    <Diagram title={text.title} caption={text.caption}>
      <svg viewBox="0 0 420 240" className="h-auto w-full" role="img" aria-label={text.caption}>
        <rect
          x="60"
          y="70"
          width="300"
          height="76"
          rx="4"
          fill={fillSurface}
          stroke={stroke}
          strokeWidth="2"
        />

        {[0, 1, 2, 3].map((index) => pin(index, 92, index < 2))}
        <rect
          x="320"
          y="82"
          width="20"
          height="20"
          rx="2"
          fill={fillMuted}
          stroke={strokeSubtle}
          strokeDasharray="3 2"
        />
        <text x="330" y="62" fill={textMuted} fontSize="10" textAnchor="middle">
          {l.key}
        </text>

        {[0, 1, 2, 3, 4].map((index) => pin(index, 124, index < 2))}

        {sign(0, 62, true)}
        {sign(1, 62, false)}
        {sign(0, 164, true)}
        {sign(1, 164, false)}

        {pair(0, 'above', l.powerLed)}
        {pair(2, 'above', l.powerSw)}
        {pair(0, 'below', l.hddLed)}
        {pair(2, 'below', l.resetSw)}

        <circle cx="50" cy="220" r="6" fill={accent} />
        <text x="62" y="224" fill={textMuted} fontSize="11">
          {text.polarity}
        </text>
        <circle cx="256" cy="220" r="6" fill={fillMuted} stroke={strokeSubtle} strokeWidth="1.5" />
        <text x="268" y="224" fill={textMuted} fontSize="11">
          {text.noPolarity}
        </text>
      </svg>
    </Diagram>
  );
}

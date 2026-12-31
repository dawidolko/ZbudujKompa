/* HeroTraces: The traces of the home page. One runs from every contact of the edge connector to the stand the
   computer is on, in the colour of the part the contact leads to. Decoration: the contacts are the links.
   The drawing stretches with the block, so the ends stay on the contacts at every width; the lines keep their
   thickness. */
import type { PartCategory } from '@/lib/parts';

const traces: [PartCategory, string][] = [
  ['cooler', 'M100 560V512L112 500H760L800 440V400'],
  ['cpu', 'M300 560V528L312 516H786L836 446V400'],
  ['storage', 'M500 560V544L512 532H812L872 452V400'],
  ['gpu', 'M700 560L718 546H840L908 458V400'],
  ['ram', 'M900 560V540L944 480V400'],
  ['case', 'M1100 560V524L1040 470V400'],
  ['psu', 'M1300 560V520L1150 440V400'],
];

export function HeroTraces() {
  return (
    <svg
      viewBox="0 0 1400 560"
      preserveAspectRatio="none"
      className="hero-traces"
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      {traces.map(([part, d]) => (
        <path
          key={part}
          d={d}
          data-part={part}
          vectorEffect="non-scaling-stroke"
          className="bd-trace"
        />
      ))}
    </svg>
  );
}

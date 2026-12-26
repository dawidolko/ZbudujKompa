/* Localized: A string that exists in every supported locale.
   Socket: A CPU socket, which is the anchor most build decisions hang off: it fixes the chipset family, the
   memory generation and the cooler mounting pattern.
   name: Marketing name, e.g. "AM5" or "LGA1851". Not translated.
   supportedUntil: Vendor's stated support horizon, when one has been announced.
   verdict: Short, honest guidance on who this platform is still right for.
   status: Whether the socket is still receiving new CPU releases.
   overclocking: Overclocking support: full, memory-only, or none.
   BuildPart: A part in a reference build. Deliberately carries no price. Hardware pricing moves weekly, so a
   build reads its figures from the catalogue's dated records instead of keeping its own copy, which would go
   stale without any signal to the reader.
   name: Manufacturer and model. Brand names are not translated.
   expectation: Realistic performance expectation, stated without hype. */
import type { PriceRange } from './parts/types.ts';
import type { Locale } from '@/i18n/config';

export type Localized<T = string> = Record<Locale, T>;

export type Vendor = 'amd' | 'intel';

export type Socket = {
  slug: string;
  vendor: Vendor;
  name: string;
  launched: number;
  supportedUntil?: number;
  memory: ('ddr4' | 'ddr5')[];
  pcie: string;
  coolerMount: string;
  tagline: Localized;
  description: Localized;
  verdict: Localized;
  chipsets: Chipset[];
  status: 'current' | 'mature' | 'legacy';
};

export type Chipset = {
  name: string;
  overclocking: 'full' | 'memory' | 'none';
  tier: 'flagship' | 'mainstream' | 'budget';
  note: Localized;
};

export type CoolingType = 'air' | 'aio' | 'custom-loop';

export type CoolingProfile = {
  slug: string;
  type: CoolingType;
  name: Localized;
  tagline: Localized;
  description: Localized;
  wattage: { min: number; max: number };
  noise: { min: number; max: number };
  price: PriceRange;
  pros: Localized<string[]>;
  cons: Localized<string[]>;
  bestFor: Localized;
};

export type ComponentKind =
  'cpu' | 'motherboard' | 'ram' | 'gpu' | 'storage' | 'psu' | 'case' | 'cooler';

export type BuildPart = {
  kind: ComponentKind;
  name: string;
  rationale: Localized;
};

export type Build = {
  slug: string;
  name: Localized;
  tagline: Localized;
  description: Localized;
  vendor: Vendor;
  socketSlug: string;
  useCase: Localized;
  expectation: Localized;
  parts: BuildPart[];
  difficulty: Difficulty;
};

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type GuideCategory =
  'basics' | 'assembly' | 'cooling' | 'platform' | 'software' | 'troubleshooting' | 'optimisation';

export type GuideStep = {
  id: string;
  title: Localized;
  body: Localized<string[]>;
  warning?: Localized;
  minutes?: number;
  tools?: Localized<string[]>;
};

export type Guide = {
  slug: string;
  category: GuideCategory;
  title: Localized;
  summary: Localized;
  difficulty: Difficulty;
  updated: string;
  steps: GuideStep[];
  related: string[];
};

export type GlossaryTerm = {
  slug: string;
  term: string;
  definition: Localized;
  category: GuideCategory;
};

export type FaqEntry = {
  id: string;
  question: Localized;
  answer: Localized;
};

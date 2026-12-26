/* PartCategory: Component catalogue types. These describe real parts in enough detail to answer the questions
   the configurator actually has to answer: does this fit, will it be enough, and what does it cost. Anything
   that does not feed one of those decisions is deliberately left out — a spec sheet nobody acts on is noise.
   PriceTier: Where a part sits in its category's price range. Tiers compare parts within one category.
   `prices.ts` stores them, and the price refresh moves a part whose price leaves the limits in
   `price-tiers.ts`.
   PriceRange: A price band in PLN. The site has no server and no shop feed, so a band cannot be live. It runs
   from the lowest sensible new price to the typical price at a mainstream shop on the day in `prices.ts`,
   which is what the interface shows beside it. The figures come from `prices.ts` alone;
   `scripts/update-prices.mjs` can refresh them once a SerpApi key is configured. `unavailable` marks a part
   with no credible price. Its `min` and `max` are zero only to keep the shape, so anything that sums or
   compares has to check the flag first. `checkedAt` is what decides whether the band may be shown.
   PriceTotal: A sum of bands, with how many parts could not be included in it.
   name: Manufacturer and model. Brand names are never translated.
   url: Manufacturer product page, so a reader can check the specification.
   integratedGraphics: Whether the chip has usable graphics without a discrete card.
   m2: Every M.2 storage slot, fastest first, from the manufacturer's page.
   GpuPower: The power connectors a graphics card needs. Wattage alone does not tell you which cables a supply
   must have, so this is recorded as the vendor states it rather than derived from board power.
   pcie8pin: 8-pin PCIe cables needed: the card's own sockets, or for a 12V-2x6 card the inputs of the adapter
   in the box.
   cableRating: Minimum rating of a native 12V-2x6 cable, in watts, where the vendor lists one. On an 8-pin
   card it is the 16-pin alternative NVIDIA accepts.
   power: Highest published power draw in watts (maximum, or average active where that is all the datasheet
   gives). Absent where the maker publishes none, in which case the PSU calculator falls back to a generic
   figure.
   design: Physical design of an air cooler. The thermal calculator maps it onto a cooler class, because a
   single and a dual tower differ far more than their wattage ratings suggest.
   wattage: Sustained wattage it can dissipate without becoming loud. */
import type { Localized } from '../types.ts';

export type PartCategory =
  'cpu' | 'motherboard' | 'ram' | 'gpu' | 'storage' | 'psu' | 'case' | 'cooler';

export type PriceTier = 'budget' | 'value' | 'midrange' | 'high' | 'flagship';

export type PriceRange = { min: number; max: number; unavailable?: boolean; checkedAt?: string };

export type PriceTotal = PriceRange & { unpriced: number };

type PartBase = {
  id: string;
  name: string;
  brand: string;
  tier: PriceTier;
  price: PriceRange;
  note: Localized;
  url?: string;
};

export type Cpu = PartBase & {
  category: 'cpu';
  socket: string;
  cores: number;
  threads: number;
  tdp: number;
  peakPower: number;
  memory: ('ddr4' | 'ddr5')[];
  integratedGraphics: boolean;
  gamingScore: number;
  multiScore: number;
  unlocked: boolean;
};

export type M2Slot = {
  label: string;
  gen: 3 | 4 | 5;
  lanes: 2 | 4;
  wiredTo: 'cpu' | 'chipset';
  note?: Localized;
};

export type Motherboard = PartBase & {
  category: 'motherboard';
  socket: string;
  chipset: string;
  formFactor: 'ATX' | 'Micro-ATX' | 'Mini-ITX';
  memoryType: 'ddr4' | 'ddr5';
  memorySlots: number;
  m2Slots: number;
  m2: M2Slot[];
  fanHeaders: number;
  specSource: string;
  vrmRating: number;
  wifi: boolean;
};

export type Ram = PartBase & {
  category: 'ram';
  type: 'ddr4' | 'ddr5';
  capacity: number;
  modules: number;
  speed: number;
  casLatency: number;
  height: number;
};

export type GpuPower = {
  connector: '12v-2x6' | '8pin';
  pcie8pin: number;
  cableRating?: number;
  source: string;
};

export type Gpu = PartBase & {
  category: 'gpu';
  vram: number;
  tdp: number;
  recommendedPsu: number;
  power: GpuPower;
  length: number;
  slots: number;
  performanceScore: number;
  targetResolution: '1080p' | '1440p' | '4K';
};

export type Storage = PartBase & {
  category: 'storage';
  kind: 'nvme' | 'sata-ssd' | 'hdd';
  capacity: number;
  readSpeed: number;
  pcieGen?: 3 | 4 | 5;
  tbw?: number;
  power?: number;
  powerSource?: string;
};

export type Psu = PartBase & {
  category: 'psu';
  wattage: number;
  efficiency: 'Bronze' | 'Gold' | 'Platinum' | 'Titanium';
  modular: 'no' | 'semi' | 'full';
  formFactor: 'ATX' | 'SFX';
  atx31: boolean;
  warranty: number;
};

export type Case = PartBase & {
  category: 'case';
  formFactors: ('ATX' | 'Micro-ATX' | 'Mini-ITX')[];
  maxCoolerHeight: number;
  maxGpuLength: number;
  radiatorSupport: number[];
  psuFormFactor: 'ATX' | 'SFX';
  volume: number;
  driveBays: number;
};

export type Cooler = PartBase & {
  category: 'cooler';
  kind: 'air' | 'aio';
  design?: 'boxed' | 'low-profile' | 'single-tower' | 'dual-tower';
  sockets: string[];
  wattage: number;
  height?: number;
  radiatorSize?: number;
  noise: number;
  ramClearance?: number;
};

export type Part = Cpu | Motherboard | Ram | Gpu | Storage | Psu | Case | Cooler;

export type BuildSelection = Partial<Record<PartCategory, string>>;

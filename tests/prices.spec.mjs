/*
 * Price data and the refresh logic. Pure logic, so no browser or network.
 *
 * The SerpApi fixture is hand-written to the provider's documented shape. These
 * tests prove the parsing against that shape, not against the real API. The
 * titles in "Titles from the 2026-12-04 run" are real, from that run's log.
 * categoryOf: Every query as the refresh uses it, with its category words added.
 */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  amountFromLabel,
  bandFromResponse,
  bandsDiffer,
  CATEGORY_NOT,
  describeMiss,
  extractOffers,
  implausibleStep,
  isNewPolishOffer,
  matchesPart,
  median,
  normaliseTitle,
  mergeOffers,
  mergeRefresh,
  planQueue,
  productCandidates,
  productOffers,
  refusalReason,
  rejectOutliers,
  renderPricesModule,
  SEARCH_RESERVE,
  shortfall,
} from '../scripts/lib/price-matching.mjs';
import { latestPrice, renderEnergyModule } from '../scripts/lib/energy-price.mjs';
import { electricityPrice } from '../src/lib/energy-price.ts';
import { allParts } from '../src/lib/parts/selection.ts';
import { autoPick } from '../src/lib/parts/autopick.ts';
import { priceQueries } from '../src/lib/parts/price-queries.ts';
import { tierAfter, tierForPrice } from '../src/lib/parts/price-tiers.ts';
import { priceRecords } from '../src/lib/parts/prices.ts';
import {
  catalogueCheckedAt,
  isPriceStale,
  priceAgeScript,
  priceOf,
  sumPrices,
} from '../src/lib/parts/pricing.ts';

const here = dirname(fileURLToPath(import.meta.url));

let passed = 0;
let failed = 0;

function report(condition, ok, bad) {
  if (condition) {
    passed += 1;
    console.log(`  ok   ${ok}`);
  } else {
    failed += 1;
    console.log(`  FAIL ${bad}`);
  }
}

const sample = JSON.parse(
  readFileSync(join(here, 'fixtures/serpapi-google-shopping.sample.json'), 'utf8'),
);

console.log('\nThe data module');

const ids = allParts.map((part) => part.id);
report(
  ids.every((id) => priceRecords[id]),
  'every catalogue part has a price record',
  'a catalogue part has no price record',
);
report(
  ids.every((id) => priceQueries[id]),
  'every catalogue part has a search query',
  'a catalogue part has no search query',
);

const records = Object.entries(priceRecords);
report(
  records.every(([, r]) => r.min === null || (r.min >= 0 && r.max >= r.min)),
  'every band runs upwards',
  'a band has max below min',
);
report(
  records.every(([, r]) => /^\d{4}-\d{2}-\d{2}$/.test(r.checkedAt)),
  'every record has a calendar date',
  'a record has a malformed date',
);
report(
  records.every(
    ([, r]) => r.sources.length > 0 && r.sources.every((s) => s.url.startsWith('https://')),
  ),
  'every record names at least one https source',
  'a record has no usable source',
);
report(
  records.every(
    ([, r]) => (r.min === null) === (r.max === null) && (r.min === null) === Boolean(r.reason),
  ),
  'a missing price always comes with a reason',
  'a record mixes a price with a reason, or has neither',
);

console.log('\nParts without a price');

const unavailable = allParts.filter((part) => part.price.unavailable);
report(unavailable.length > 0, 'some parts are flagged', 'no part is flagged as unavailable');
report(
  sumPrices([{ min: 100, max: 200 }, priceOf(unavailable[0].id)]).unpriced === 1,
  'a total counts the part it could not include',
  'a total lost track of an unpriced part',
);
report(
  sumPrices([priceOf(unavailable[0].id)]).unavailable === true,
  'a total of nothing but unpriced parts is not a zero',
  'a total of unpriced parts reads as free',
);

const picks = Array.from({ length: 300 }, (_, seed) =>
  autoPick({ budget: 3000 + seed * 90, purpose: 'gaming', seed: seed + 1 }),
);
report(
  picks.every((pick) => pick.price.unpriced === 0),
  'the automatic build never picks a part without a price',
  'the automatic build picked an unpriced part',
);

console.log('\nThe age limit');

const day = 86_400_000;
const checked = Date.parse('2026-11-06T00:00:00Z');
report(
  !isPriceStale('2026-11-06', checked + 45 * day),
  '45 days old is still fresh',
  '45 days old was reported stale',
);
report(
  isPriceStale('2026-11-06', checked + 46 * day),
  '46 days old is stale',
  '46 days old was reported fresh',
);
report(
  catalogueCheckedAt() ===
    records
      .map(([, r]) => r)
      .filter((r) => r.min !== null && !r.manual)
      .map((r) => r.checkedAt)
      .sort()[0],
  'the catalogue date is the oldest automated one',
  'the catalogue date is not the oldest',
);

const summed = sumPrices([
  { min: 1, max: 2, checkedAt: '2026-11-06' },
  { min: 1, max: 2, checkedAt: '2026-09-01' },
]);
report(
  summed.checkedAt === '2026-09-01',
  'a total takes the oldest date among its parts',
  `a total took ${summed.checkedAt}`,
);
report(
  priceOf('rtx-5070').checkedAt === priceRecords['rtx-5070'].checkedAt,
  'a price carries the date it was checked',
  'a price lost its date',
);
report(
  priceAgeScript().includes('data-price-date') &&
    priceAgeScript().includes(`"${priceRecords['rtx-5070'].checkedAt}"`),
  'the head script knows every check date',
  'the head script is missing a check date',
);

console.log('\nReading a response');

const offers = extractOffers(sample);
report(
  offers.length === 10,
  'keeps złoty prices and drops the rest',
  `expected 10 offers, got ${offers.length}`,
);
report(
  !offers.some((offer) => offer.source === 'Foreign Shop'),
  'a dollar price is refused even though its number looks valid',
  'a dollar price was read as złoty',
);
report(
  extractOffers({}).length === 0 && extractOffers(null).length === 0,
  'a response with no results gives no offers',
  'an empty response threw or invented offers',
);

console.log('\nMatching a title to a part');

const ryzen = priceQueries['ryzen-5-7600'];
report(
  matchesPart('Procesor AMD Ryzen 5 7600 BOX', ryzen),
  'accepts the exact model',
  'rejected the exact model',
);
report(!matchesPart('AMD Ryzen 5 7600X BOX', ryzen), 'refuses the X variant', 'accepted a 7600X');
report(
  !matchesPart('Komputer Ryzen 5 7600 RTX 5060', ryzen),
  'refuses a whole computer',
  'accepted a whole computer',
);

const rtx = priceQueries['rtx-5070'];
report(matchesPart('MSI GeForce RTX 5070 12GB', rtx), 'accepts the RTX 5070', 'rejected a 5070');
report(
  matchesPart('Gigabyte RTX5070 Eagle', rtx),
  'accepts RTX5070 written solid',
  'rejected RTX5070',
);
report(!matchesPart('MSI GeForce RTX 5070 Ti 16GB', rtx), 'refuses the 5070 Ti', 'accepted a Ti');

const ram = priceQueries['flare-x5-32-6000'];
report(
  matchesPart('G.Skill Flare X5 32GB (2x16GB) DDR5-6000 CL30', ram) &&
    matchesPart('G.SKILL 32GB 6000MHz C30 Flare X5 AMD EXPO', ram),
  'accepts both ways of writing speed and latency',
  'rejected a valid memory title',
);
report(
  !matchesPart('G.Skill Flare X5 32GB DDR5-6000 CL32', ram),
  'refuses a slower memory timing',
  'accepted the wrong timing',
);

report(
  !isNewPolishOffer({ title: 'AMD Ryzen 5 7600 używany', source: 'Allegro' }) &&
    !isNewPolishOffer({ title: 'AMD Ryzen 5 7600', source: 'AliExpress' }) &&
    isNewPolishOffer({ title: 'AMD Ryzen 5 7600', source: 'x-kom.pl' }),
  'refuses used stock and foreign marketplaces',
  'let used or foreign stock through',
);

console.log('\nBuilding a band');

report(median([1, 2, 3]) === 2, 'the median of an odd set', 'wrong odd median');
report(
  median([1, 2, 3, 4]) === 2,
  'an even median stays on a real price',
  'an even median produced a price no shop showed',
);
report(
  rejectOutliers([{ price: 100 }, { price: 110 }, { price: 120 }, { price: 900 }, { price: 10 }])
    .length === 3,
  'drops figures far from the median',
  'kept an outlier',
);

const band = bandFromResponse(sample, ryzen);
report(band?.min === 699, 'the lowest credible offer is the low end', `min was ${band?.min}`);
report(band?.max === 795, 'the median offer is the typical price', `max was ${band?.max}`);
report(
  band?.sources.length > 0 && band.sources.every((source) => source.url.startsWith('https://')),
  'the band keeps links to its sources',
  'the band has no sources',
);
report(
  bandFromResponse({ shopping_results: sample.shopping_results.slice(0, 2) }, ryzen) === null,
  'too few offers give no band rather than a guess',
  'a band was built from too few offers',
);

const used = { ...sample.shopping_results[0], second_hand_condition: 'used' };
report(
  extractOffers({ shopping_results: [used] }).length === 0,
  'refuses an offer Google marks as second-hand',
  'a second-hand offer was kept',
);

const unlinked = {
  shopping_results: sample.shopping_results.map((result) => ({
    ...result,
    product_link: undefined,
  })),
};
const fallback = bandFromResponse(unlinked, ryzen);
report(
  fallback?.sources.length === 1 &&
    fallback.sources[0].url.startsWith('https://www.google.pl/search?') &&
    fallback.sources[0].url.includes('tbm=shop'),
  'offers without links still leave an https source',
  'a band without offer links has no usable source',
);

report(
  !bandsDiffer({ min: 1, max: 2 }, { min: 1, max: 2 }) &&
    bandsDiffer({ min: 1, max: 2 }, { min: 1, max: 3 }),
  'only a changed number counts as a change',
  'change detection is wrong',
);

const rendered = renderPricesModule({
  a: { min: 1, max: 2, checkedAt: '2026-11-06', sources: [{ label: 'x', url: 'https://x.pl' }] },
});
report(
  rendered.includes('export const priceRecords') && rendered.includes('"checkedAt": "2026-11-06"'),
  'the module renders with its export',
  'the rendered module is missing its export',
);

console.log('\nApplying a run');

const stored = {
  gpu: { min: 2400, max: 2500, tier: 'budget', checkedAt: '2026-01-01', sources: [] },
  cpu: { min: 1349, max: 1365, tier: 'high', checkedAt: '2026-01-01', sources: [] },
  same: { min: 500, max: 600, tier: 'budget', checkedAt: '2026-01-01', sources: [] },
  gone: {
    min: null,
    max: null,
    reason: 'no-offer',
    tier: 'value',
    checkedAt: '2026-01-01',
    sources: [],
  },
  missed: { min: 10, max: 20, tier: 'budget', checkedAt: '2026-01-01', sources: [] },
};
const applied = mergeRefresh(
  stored,
  [
    { id: 'gpu', band: { min: 3000, max: 3300, sources: [{ label: 'x', url: 'https://x.pl' }] } },
    { id: 'cpu', band: { min: 9528, max: 11411, sources: [] } },
    { id: 'same', band: { min: 500, max: 600, sources: [] } },
    { id: 'gone', band: { min: 700, max: 800, sources: [] } },
    { id: 'missed', band: null },
  ],
  {
    today: '2026-12-03',
    tierFor: (_, tier, price) => tierAfter('gpu', tier, price),
  },
);
report(
  applied.next.gpu.tier === 'midrange' && applied.retiered.some((move) => move.startsWith('gpu')),
  'a price leaving its band moves the tier',
  `the tier stayed ${applied.next.gpu.tier}`,
);
report(
  applied.next.gone.min === 700 && !applied.next.gone.reason && applied.restored[0] === 'gone',
  'a part with no price comes back when offers return',
  'an unpriced part was not restored',
);
report(
  applied.next.same.checkedAt === '2026-12-03' && !applied.changed.includes('same'),
  'an unchanged price still gets a new date',
  'a confirmed price kept its old date',
);
report(
  applied.next.missed.checkedAt === '2026-01-01',
  'a part with too few offers keeps its old date, so it can expire',
  'a part with no evidence was marked as checked',
);

report(
  applied.next.cpu.min === 1349 &&
    applied.next.cpu.checkedAt === '2026-01-01' &&
    applied.held.some((hold) => hold.startsWith('cpu')),
  'a band that jumps sevenfold is held, not published',
  `the processor moved to ${applied.next.cpu.min}`,
);
report(
  implausibleStep({ min: 1459, max: 1459 }, { min: 900, max: 1304 }) !== null &&
    implausibleStep({ min: 699, max: 809 }, { min: 720, max: 809 }) === null &&
    implausibleStep({ min: 0, max: 28 }, { min: 20, max: 30 }) === null &&
    implausibleStep({ min: null, max: null }, { min: 700, max: 800 }) === null,
  'the step limit checks both ends and skips free or unpriced parts',
  'the step limit is wrong',
);

console.log('\nCategory words');

const gamingPc = 'PC Gaming AMD Ryzen 7 7800X3D RTX 5070 32GB DDR5 1TB SSD';
report(
  !matchesPart(gamingPc, { must: ['7800X3D'], not: CATEGORY_NOT.cpu }) &&
    matchesPart('Procesor AMD Ryzen 7 7800X3D BOX', { must: ['7800X3D'], not: CATEGORY_NOT.cpu }) &&
    matchesPart('AMD Ryzen 7 8700G z grafiką Radeon 780M', {
      must: ['8700G'],
      not: CATEGORY_NOT.cpu,
    }),
  'a computer that names a card is not a processor, an APU still is',
  'the processor filter is wrong',
);
report(
  Object.keys(CATEGORY_NOT).every((category) =>
    allParts.some((part) => part.category === category),
  ),
  'every category word list names a real category',
  'a category word list names an unknown category',
);

report(
  /^\d+ results, \d+ new in zł, 0 matching/.test(describeMiss(sample, { must: ['no such part'] })),
  'a miss is explained with counts and unmatched titles',
  'a miss has no explanation',
);

console.log('\nTitles from the 2026-12-04 run');

const categoryOf = new Map(allParts.map((part) => [part.id, part.category]));
const queryFor = (id) => ({
  ...priceQueries[id],
  not: [...(priceQueries[id].not ?? []), ...(CATEGORY_NOT[categoryOf.get(id)] ?? [])],
});
const accepts = (id, titles) => titles.every((title) => matchesPart(title, queryFor(id)));
const refuses = (id, titles) => titles.every((title) => !matchesPart(title, queryFor(id)));

report(
  normaliseTitle('Płyta główna ASUS PRIME B760M-A Wi-Fi, 32GB/5600') ===
    'plyta glowna asus prime b760m-a wifi 32gb 5600',
  'titles lose case, diacritics, "Wi-Fi" and separators before matching',
  `normalised to ${normaliseTitle('Płyta główna ASUS PRIME B760M-A Wi-Fi, 32GB/5600')}`,
);

report(
  accepts('t705-2tb', ['Dysk SSD Crucial T705 2 NVMe PCIe 5.0']) &&
    accepts('990-evo-plus-2tb', ['Dysk SSD Samsung 990 EVO Plus 2 PCIe NVMe']) &&
    accepts('nv3-2tb', ['Kingston NV3 Dysk SSD 2 2280 PCIe 4.0 NVMe']),
  'a drive title that lost its "TB" still names its size',
  'a drive title without a unit was refused',
);
report(
  refuses('nv3-1tb', ['Kingston NV3 Dysk SSD 2 2280 PCIe 4.0 NVMe']) &&
    refuses('nv3-2tb', ['Kingston NV3 Dysk SSD 2 2230 PCIe 4.0 NVMe']) &&
    refuses('sn850x-4tb', [
      'Western Digital SSD WD Black SN850X 2 NVMe PCIe',
      'Western Digital Dysk SSD WD Black SN850X 8TB M.2 NVMe',
      'WD Black SN850X 2TB M.2 PCIe Gen 4 NVMe',
      'WD Black SN850X 2TB M.2 PCIe 4 NVMe',
    ]) &&
    refuses('990-evo-plus-2tb', [
      'Dysk SSD Samsung 990 EVO 2TB M.2 NVMe',
      'Dysk SSD Samsung 990 PRO 2 NVMe',
      'Samsung 990 EVO Plus 1TB M.2 PCIe 4.0 NVMe',
      'Samsung 990 EVO Plus 1TB M.2 PCIe 4,0 NVMe',
    ]),
  'a bare size is never read from M.2, a PCIe generation, another size or the short form factor',
  'a drive of another size or form factor was accepted',
);

report(
  accepts('lancool-216', ['Lian Li LAN216-1W', 'Lian Li Lancool 216 RGB Black']) &&
    refuses('lancool-216', ['Lian Li LANCOOL III RGB', 'Lian-Li LANCOOL III']),
  'the Lancool 216 is found by its model code too, and the Lancool III is not it',
  'the Lancool 216 matching is wrong',
);

report(
  accepts('tuf-b650-plus-wifi', ['ASUS TUF GAMING B650-PLUS Wi-Fi AM5']) &&
    accepts('z890-aorus-elite', ['Gigabyte Z890 AORUS ELITE WIFI 7 Płyta główna']) &&
    accepts('lowprofile-32-6000', ['G.Skill Ripjaws S5, DDR5, 32 GB, 6000MHz, CL30']) &&
    accepts('flare-x5-32-6000', ['G.Skill Flare X5 32 GB DDR5-6000 CL30']) &&
    accepts('system-power-10-550', ['be quiet! System Power 10, 550 W, 80 PLUS Bronze']),
  'spaces between a number and its unit, "Wi-Fi" and commas do not hide a match',
  'a spelling variant of the right part was refused',
);

report(
  refuses('b650m-pro-rs', [
    'Płyta główna ASRock B650M PRO RS WIFI AM5',
    'Płyta główna ASRock B650 pro RS AM5 ATX',
    'Płyta główna ASRock B650M-H/M.2+ AM5',
  ]) &&
    refuses('tuf-b650-plus-wifi', [
      'Asus TUF GAMING B650E-E WIFI Płyta główna',
      'ASUS Płyta główna TUF GAMING B650M-PLUS WIFI AM5',
      'ASUS TUF GAMING B650E-PLUS WIFI Płyta główna',
    ]) &&
    refuses('x870e-tomahawk', ['Płyta główna MSI MAG X870E TOMAHAWK MAX WIFI']) &&
    refuses('b850-tomahawk', ['MSI MAG B850 TOMAHAWK MAX WIFI II Płyta główna']) &&
    refuses('prime-b760m-a', [
      'Płyta ASUS PRIME B760M-A WIFI',
      'Asus PRIME B760M-A D4 WIFI Płyta główna',
      'ASUS PRIME B760M-A D4-CSM Płyta główna',
      'ASUS PRIME B760M-A Wi-Fi',
    ]) &&
    refuses('z890-aorus-elite', [
      'Gigabyte Z890 AORUS ELITE WIFI7 PLUS Płyta główna',
      'Gigabyte Płyta główna Z890 A ELITE WF7 ICE',
    ]) &&
    refuses('a620m-hdv', ['Asrock A620AM-X WIFI Płyta główna', 'ASRock A620AM PRO-A Płyta główna']),
  'other boards in the same family are still refused, "Wi-Fi" included',
  'another motherboard was accepted',
);

report(
  refuses('flare-x5-32-6000', [
    'G.Skill Pamięć PC DDR5 32GB Flare X5 AMD 6000MHz CL36-36 EXPO',
    'G.Skill Flare X5 F5-6000J2836G16GX2-FX5W — Zestaw RAM 32 GB DDR5-6000',
    'G.SKILL DDR5 Flare X5 AMD EXPO',
  ]) &&
    refuses('lowprofile-32-6000', ['G.Skill Ripjaws S5, DDR5, 32 GB, 6000MHz, CL32']) &&
    refuses('fury-beast-32-6000', ['Kingston Pamięć DDR5 FURY Beast 32GB CL36']) &&
    refuses('crucial-32-5600', ['Crucial Pamięć DDR5 32GB/5600 CL46']) &&
    refuses('fury-renegade-64-6000', ['Kingston Pamięć DDR5 FURY Beast 64GB/6000 CL30 EXPO']),
  'memory with another timing, another line or no stated speed is still refused',
  'a memory kit that is not the part was accepted',
);

report(
  refuses('rm850x', ['Corsair Zasilacz RM850x SHIFT 850W ATX 80+ Gold']) &&
    refuses('mpg-a1000g', ['Zasilacz MSI MAG A1000GL PCIE5 II 1000W']) &&
    refuses('sf850l', ['Corsair Zasilacz SF Series SF850 80 PLUS Platinum SFX']) &&
    refuses('system-power-10-550', [
      'Zasilacz be quiet! System Power 11',
      'be quiet! System Power B10, 550 W, 200 - 240 V, 50 Hz, 4 A, Aktywne, 1',
    ]) &&
    refuses('pure-power-12m-650', ['be quiet! Zasilacz Pure Power 12']) &&
    refuses('prime-tx-1000', ['Seasonic Zasilacz 1000W Prime GX-1000']) &&
    refuses('nh-l12s', ['Noctua NH-L12Sx77']) &&
    refuses('nh-u12a', ['Chłodzenie CPU Noctua NH-U12S redux']) &&
    refuses('liquid-freezer-iii-360', [
      'Chłodzenie wodne Arctic Liquid Freezer III 360 Pro ARGB White',
    ]) &&
    refuses('kraken-360', ['NZXT Kraken Plus 360 RGB']) &&
    refuses('terra', ['Fractal Design Obudowa North XL']),
  'other power supplies, coolers and cases from the misses are still refused',
  'another power supply, cooler or case was accepted',
);

report(
  refuses('ryzen-5-5600', [
    'Komputer Smx Battlestation G2A R5-5600/16GB/1TB/RTX5050',
    'Zestaw Amd Ryzen 5 5600 B550 Aorus Elite',
    'Zestaw Komputer Gamingowy Ryzen 5 5600 Rtx 3050',
    'AMD Ryzen 5 5600 + plyta glowna B550',
  ]) &&
    refuses('ryzen-7-7800x3d', [
      'Zestaw Komputer GAMINGOWY Ryzen 7 7800X3D RX 9060XT 8GB',
      'Komputer gamingowy ALTREO PC Ryzen 7 7800X3D 1TB RTX 5060 TI Win11 Cza',
    ]) &&
    refuses('ryzen-9-9950x', ['AMD Ryzen 9 9950X 64GB DDR5 2TB', 'Ryzen 9 9950X 2x32 GB']) &&
    refuses('ryzen-7-5800x3d', ['AMD Ryzen 7 5800X Procesor', 'AMD Ryzen 7 7800X3D Procesor']) &&
    refuses('core-ultra-7-265k', [
      'Intel Core Ultra 7 265KF Procesor',
      'Procesor Intel Core Ultra 7 270K Plus',
    ]) &&
    accepts('ryzen-9-9950x', ['Procesor AMD Ryzen 9 9950X, 4.3 GHz, 64 MB, BOX']) &&
    accepts('core-ultra-7-265k', ['Intel Core Ultra 7 265K Procesor 3.9 GHz 30 MB']),
  'a processor title that lists memory or a drive is a computer; cache in MB is not',
  'the processor filter let a computer in or refused a processor',
);
report(
  allParts
    .filter((part) => part.category === 'cpu')
    .every((part) => priceQueries[part.id].q.startsWith('Procesor ')),
  'processor searches ask for a processor, not a computer',
  'a processor search has no category word',
);

console.log('\nProduct pages');

const listed = (title, price, more = {}) => ({
  title,
  source: 'RTV Euro AGD',
  price: `${price},00 zł`,
  extracted_price: price,
  immersive_product_page_token: title,
  ...more,
});
const storeRow = (name, title, price, stock = 'W magazynie, online') => ({
  name,
  title,
  price: `${price},00 zł`,
  extracted_price: price,
  link: `https://${name.toLowerCase()}/p?id=1&utm_source=free&srsltid=abc`,
  details_and_offers: [stock, 'Bezpłatna dostawa'],
});
const tomahawk = queryFor('z890-tomahawk');
const board = 'MSI MAG Z890 TOMAHAWK WIFI Płyta główna';
const searchPage = {
  shopping_results: [
    listed('MSI PRO Z890-A WIFI Płyta główna', 1620),
    listed('MSI MAG Z890 TOMAHAWK WIFI II', 1931, { multiple_sources: true }),
    listed(board, 2228),
    listed(board, 1450, { multiple_sources: true }),
  ],
};
const soldOut = 'Asortyment niedostępny online';
const boardPage = (stock) => ({
  product_results: {
    stores: [
      storeRow('Komputronik.pl', 'Msi Mag Z890 Tomahawk Wifi', 1459, stock),
      storeRow('kakto.pl', 'MSI Płyta główna MAG Z890 TOMAHAWK WIFI s1851 4DDR5 ATX', 1380, stock),
      storeRow('Alsen', 'MSI Płyta główna MAG Z890 TOMAHAWK WIFI s1851 4DDR5 ATX', 1367),
      storeRow('IwoComputers', 'Powystawowy MSI MAG Z890 Tomahawk WiFi', 1077),
      storeRow('Microless.com', 'MSI MAG Z890 Tomahawk WIFI', 1300),
      storeRow('Ceneo.pl', 'Msi Mag Z890 Tomahawk Wifi', 1367),
      storeRow('Inny', 'MSI MAG Z890 TOMAHAWK MAX WIFI', 1400),
    ],
  },
});
report(
  productCandidates(searchPage, tomahawk, { min: 1269, max: 1401 })
    .slice(0, 2)
    .every(({ title }) => title === board) &&
    productCandidates(searchPage, tomahawk, { min: 1269, max: 1401 })[0].order === 3,
  'the page opened first is the part itself, near its last price',
  'another product would have been opened first',
);
report(
  productCandidates(
    {
      shopping_results: [listed('Crucial Pamięć DDR5 Pro 5600', 1400), listed('Crucial T705', 900)],
    },
    queryFor('crucial-32-5600'),
  ).length === 1,
  'a title cut short is still worth opening, another product of the brand is not',
  'the choice of a shortened title is wrong',
);
report(
  bandFromResponse(searchPage, tomahawk) === null &&
    JSON.stringify(
      Object.entries(bandFromResponse(searchPage, tomahawk, 3, [boardPage()])).slice(0, 2),
    ) === '[["min",1367],["max",1380]]',
  'the shops of a product page complete the band; used, foreign, compared and other offers do not',
  `the band was ${JSON.stringify(bandFromResponse(searchPage, tomahawk, 3, [boardPage()]))}`,
);
report(
  productOffers(boardPage()).length === 4 && productOffers(boardPage(soldOut)).length === 2,
  'an offer that is not in stock is left out',
  'the stock mark of a shop was misread',
);
report(
  productOffers(boardPage())[0].url === 'https://komputronik.pl/p?id=1',
  'a link to a shop carries no tracking',
  `the link was ${productOffers(boardPage())[0].url}`,
);
report(
  mergeOffers([
    { source: 'x-kom.pl', price: 120 },
    { source: 'X-kom.pl', price: 100 },
    { source: 'Morele.net', price: 110 },
  ]).length === 2,
  'a shop listed twice counts once',
  'one shop was counted as two',
);
report(
  refuses('990-evo-plus-2tb', ['990 Evo Plus 1tb 2tb M. 2 2280 Pcie4 Nvme Internal Gaming SSD']) &&
    accepts('990-evo-plus-2tb', ['Samsung 990 EVO Plus 2TB M.2 1200 TBW']) &&
    refuses('o11-dynamic-evo', ['Lian Li O11 Dynamic EVO Top I/O Panel']) &&
    accepts('liquid-freezer-iii-360', ['Chłodzenie ARCTIC Liquid Freezer III Black 360mm']) &&
    accepts('focus-gx-850', ['Seasonic Focus GX-850']),
  'listings of several sizes and accessories are refused, the other spellings are not',
  'a title from the 2026-12-17 run is read wrong',
);

report(
  !isNewPolishOffer({ title: 'Chłodzenie NZXT Kraken 360 RGB (U)', source: 'Sklep' }) &&
    !isNewPolishOffer({ title: 'Acer Radeon RX 7600', source: 'rightdeal.sk' }) &&
    !isNewPolishOffer({ title: 'Crucial T705 2TB', source: 'ovolt.eu' }) &&
    isNewPolishOffer({ title: 'Crucial T705 2TB', source: 'Morele.net' }),
  'a used unit marked (U), a shop abroad and a shop with old prices are left out',
  'an offer that is no Polish shelf price got through',
);
const longAgo = {
  drive: { min: 2403, max: 2403, tier: 'flagship', checkedAt: '2026-11-06', sources: [] },
};
const renewed = (shops, readOn) =>
  mergeRefresh(
    longAgo,
    [{ id: 'drive', readOn, band: { min: 1499, max: 1936, sources: [], shops } }],
    {
      today: readOn,
      tierFor: (_, tier) => tier,
      isExpired: (r, on) => isPriceStale(r.checkedAt, Date.parse(on)),
    },
  );
report(
  renewed(8, '2026-12-31').next.drive.max === 1936 &&
    !('shops' in renewed(8, '2026-12-31').next.drive) &&
    renewed(4, '2026-12-31').held.length === 1 &&
    renewed(8, '2026-11-20').held.length === 1,
  'an expired price does not hold back a new one that five shops agree on',
  'the old price was used wrongly as a measure',
);

console.log('\nPrice labels');

report(
  amountFromLabel('1 299,00 zł') === 1299 &&
    amountFromLabel('1 299,99 zł') === 1299.99 &&
    amountFromLabel('1.299,00 zł') === 1299 &&
    amountFromLabel('PLN 1,299.00') === 1299 &&
    amountFromLabel('2 499 zł') === 2499 &&
    amountFromLabel('zł') === null,
  'Polish and English price labels give the right amount',
  'a price label was read wrongly',
);
const labelled = {
  shopping_results: [
    { title: 'Procesor AMD Ryzen 5 7600', price: '1 049,00 zł', source: 'x-kom.pl' },
    { title: 'Procesor AMD Ryzen 5 7600', price: '999 zl', extracted_price: 999, source: 'a' },
    { title: 'Procesor AMD Ryzen 5 7600', price: '$189.00', extracted_price: 189, source: 'b' },
    { title: 'Procesor AMD Ryzen 5 7600', price: '189,00 €', extracted_price: 189, source: 'c' },
  ],
};
const labelledOffers = extractOffers(labelled);
report(
  labelledOffers.length === 2 &&
    labelledOffers[0].price === 1049 &&
    labelledOffers[1].price === 999,
  'a złoty label without a number is read from the label, and "zl" counts as złoty',
  `read ${JSON.stringify(labelledOffers.map((offer) => offer.price))}`,
);
const dollars = {
  shopping_results: [
    { title: 'Intel Arc B580', price: '$249.00', extracted_price: 249, source: 'x' },
    { title: 'Intel Arc B580', price: '$259.00', extracted_price: 259, source: 'y' },
  ],
};
report(
  describeMiss(dollars, priceQueries['arc-b580']).includes('2 other currency') &&
    describeMiss(dollars, priceQueries['arc-b580']).includes('"$249.00"'),
  'a miss with no złoty offer says which currency the feed sent',
  'a miss in another currency is not explained',
);
const spread = {
  shopping_results: [800, 820, 840, 3000].map((price, index) => ({
    title: 'Procesor AMD Ryzen 5 7600 BOX',
    price: `${price} zł`,
    extracted_price: price,
    source: `shop ${index}`,
  })),
};
report(
  /3000 \(outlier\)/.test(describeMiss(spread, ryzen)) &&
    !/800 \(outlier\)/.test(describeMiss(spread, ryzen)),
  'a miss lists the matched prices and marks the outliers',
  'a miss hides which matched offers were dropped',
);

console.log('\nRefusing a run');

report(
  refusalReason({ refreshed: 0, pricedRefreshed: 0, pricedQueued: 100 }) !== null,
  'a run that refreshed nothing is refused',
  'an empty run would have been written',
);
report(
  refusalReason({ refreshed: 32, pricedRefreshed: 32, pricedQueued: 89 }) === null &&
    shortfall({ pricedRefreshed: 32, pricedQueued: 89 }) !== null,
  'a partial run keeps what it found and reports the shortfall',
  'a partial run was thrown away or passed silently',
);
report(
  shortfall({ pricedRefreshed: 80, pricedQueued: 100 }) === null,
  'a mostly complete run reports no shortfall',
  'a good run reported a shortfall',
);

console.log('\nPlanning the searches');

const planRecords = {
  old: { min: 100, max: 120, checkedAt: '2026-11-06' },
  fresh: { min: 100, max: 120, checkedAt: '2026-11-21' },
  older: { min: 100, max: 120, checkedAt: '2026-10-30' },
  gone: { min: null, max: null, checkedAt: '2026-10-01' },
  fixed: { min: 100, max: 120, checkedAt: '2026-10-01', manual: true },
  unqueried: { min: 100, max: 120, checkedAt: '2026-10-01' },
};
const planQueries = { old: {}, fresh: {}, older: {}, gone: {}, fixed: {} };
const plannedIds = (plan) => plan.queue.map(([id]) => id).join(',');

report(
  plannedIds(planQueue(planRecords, planQueries, { cap: 10 })) === 'older,old,fresh,gone',
  'priced parts are searched oldest check first, then unpriced, skipping manual and unqueried',
  `unexpected order: ${plannedIds(planQueue(planRecords, planQueries, { cap: 10 }))}`,
);
report(
  planQueue(planRecords, planQueries, { cap: 2 }).queue.length === 2 &&
    planQueue(planRecords, planQueries, { cap: 2 }).deferred === 2,
  'a run spends no more than its cap and defers the rest',
  'the per-run cap was ignored',
);
report(
  plannedIds(planQueue(planRecords, planQueries, { cap: 10, searchesLeft: SEARCH_RESERVE + 1 })) ===
    'older' &&
    planQueue(planRecords, planQueries, { cap: 10, searchesLeft: SEARCH_RESERVE }).queue.length ===
      0 &&
    planQueue(planRecords, planQueries, { cap: 10, searchesLeft: 0 }).queue.length === 0,
  'a run never touches the reserve, so the monthly cap is never reached',
  'a run would have spent the reserve or gone past the cap',
);

report(
  plannedIds(planQueue(planRecords, planQueries, { cap: 10, checkedBefore: '2026-11-21' })) ===
    'older,old,gone',
  'a price checked recently is left alone, an unpriced part is not',
  'a recent price would have been searched for again',
);

console.log('\nPrice tiers');

const priced = allParts.filter((part) => !part.price.unavailable);
report(
  priced.every((part) => tierAfter(part.category, part.tier, part.price.max) === part.tier),
  'every part sits inside its band today',
  `outside: ${priced
    .filter((part) => tierAfter(part.category, part.tier, part.price.max) !== part.tier)
    .map((part) => part.id)
    .join(', ')}`,
);
report(
  tierAfter('gpu', 'midrange', 4500) === 'midrange' &&
    tierAfter('gpu', 'midrange', 5000) === 'high',
  'an ordinary swing keeps the tier and a real move changes it',
  'the tolerance around a band is wrong',
);
report(
  tierForPrice('cpu', 100) === 'budget' && tierForPrice('cpu', 99_999) === 'flagship',
  'the two ends of the scale resolve',
  'a price fell off the scale',
);

console.log('\nRunning without a key');

const run = spawnSync(
  process.execPath,
  [
    '--experimental-strip-types',
    '--disable-warning=ExperimentalWarning',
    'scripts/update-prices.mjs',
  ],
  {
    cwd: join(here, '..'),
    encoding: 'utf8',
    env: Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'SERPAPI_KEY')),
  },
);
report(
  run.status === 0 && run.stdout.includes('SERPAPI_KEY is not set'),
  'the script exits cleanly and says why',
  `exit ${run.status}: ${run.stderr}`,
);

const failing = spawnSync(
  process.execPath,
  [
    '--experimental-strip-types',
    '--disable-warning=ExperimentalWarning',
    'scripts/update-prices.mjs',
  ],
  {
    cwd: join(here, '..'),
    encoding: 'utf8',
    timeout: 60_000,
    env: { ...process.env, SERPAPI_KEY: 'invalid', SERPAPI_ENDPOINT: 'http://127.0.0.1:9/search' },
  },
);
report(
  failing.status === 1 && failing.stderr.includes('::error::'),
  'with a key set, a failed refresh exits with an error',
  `exit ${failing.status}: ${failing.stderr}`,
);
report(
  readFileSync(join(here, '../src/lib/parts/prices.ts'), 'utf8').includes(
    'export const priceRecords',
  ),
  'and leaves the data module in place',
  'a failed run damaged the data module',
);

console.log('\nThe electricity price');

const eurostat = {
  updated: '2026-10-19T23:00:00+0200',
  value: { 0: 1.0827, 1: 1.1505, 2: 1.2724 },
  status: { 2: 'p' },
  dimension: { time: { category: { index: { '2025-S1': 0, '2025-S2': 1, '2026-S1': 2 } } } },
};
const latest = latestPrice(eurostat);
report(
  latest?.pricePerKwh === 1.2724 && latest.period === '2026-S1' && latest.provisional,
  'takes the newest period and notes that it is provisional',
  `read ${JSON.stringify(latest)}`,
);
report(
  latestPrice({ ...eurostat, value: { 0: 1.0827, 1: 1.1505 } })?.period === '2025-S2',
  'skips a period that has no value yet',
  'picked a period with no value',
);
report(
  latestPrice({ ...eurostat, value: { 2: 127.24 } }) === null &&
    latestPrice({}) === null &&
    latestPrice(null) === null,
  'refuses an implausible figure or an empty answer',
  'accepted a broken answer',
);
report(
  renderEnergyModule(latest).includes('export const electricityPrice') &&
    renderEnergyModule(latest).includes('eurostat'),
  'the electricity module renders with its export and source',
  'the rendered electricity module is incomplete',
);
report(
  electricityPrice.pricePerKwh > 0.3 &&
    electricityPrice.pricePerKwh < 5 &&
    /^\d{4}-S[12]$/.test(electricityPrice.period) &&
    electricityPrice.source.url.startsWith('https://'),
  'the stored electricity price is plausible, dated and sourced',
  'the stored electricity price is malformed',
);

console.log(`\n${passed}/${passed + failed} passed`);
process.exit(failed > 0 ? 1 : 0);

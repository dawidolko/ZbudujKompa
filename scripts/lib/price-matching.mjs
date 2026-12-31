/*
 * Pure logic for the price refresh: reading a SerpApi Google Shopping
 * response, deciding which offers are really the part, and turning what is left
 * into a price band. Nothing here touches the network or the disk, so all of it
 * can be tested against a sample response.
 * MIN_OFFERS: An offer needs at least this many siblings before a band is trusted.
 * MAX_SEARCHES_PER_RUN: The free plan has 250 searches a month. A run spends at most this many, oldest checks
 * first, so two scheduled runs and a few manual ones stay inside the plan. Every priced part is still checked
 * well within the 45-day age limit.
 * PRODUCT_PAGES_PER_PART: How many product pages one part may open when the search page alone gives too few
 * offers. Each page costs one search.
 * MIN_DAYS_BETWEEN_CHECKS: A price confirmed this recently is not searched for again, so a run soon after a
 * manual one leaves the month's searches for the next.
 * CONDITION_WORDS: Second-hand or damaged stock, which would drag a retail band down.
 * MEMORY_OR_DRIVE_SIZE: A size in gigabytes or terabytes, such as "32GB", "2x16 GB" or "1TB". A processor's
 * cache is given in megabytes, so a processor title that states one lists the memory or the drive of a whole
 * computer.
 * CATEGORY_NOT: Words that put an offer in another category. A gaming PC listed as "Ryzen 7 7800X3D RTX 5070
 * 32GB 1TB" names no machine at all, so a processor title that also names a graphics card, a drive, a memory
 * size or an operating system is a whole computer or a bundle, never the processor on its own. "Radeon" alone
 * is left out because a Ryzen with integrated graphics carries it in its name.
 * MAX_STEP_UP: How far one run may move a price that was already confirmed. A part does not get 40 % dearer
 * or 30 % cheaper in the two weeks between runs, so a band outside these limits is a wrong match: a whole
 * computer, a bundle, a second- hand listing or another model. The part keeps its previous record, date
 * included, and the run log names it so a person can check it by hand.
 * FOREIGN_MARKETPLACES: Marketplaces that ship from abroad, so the price is not a Polish shelf price.
 * FOREIGN_DOMAIN: The same for a shop that is listed under a foreign address.
 * STALE_SHOPS: On 2026-12-31 this shop listed 64 GB DDR5 kits for 1064 zł as in stock, while every other shop
 * asked about 7000 zł, and it was as far off on other memory and drives. Its feed is not kept up to date.
 * PRICE_COMPARISONS: They repeat the price of a shop, so they are not one more opinion about it.
 * SOLD_OUT: How a product page marks an offer that is not in stock. Such prices turned out to be stale.
 * SEVERAL_SIZES: A drive listing that names two sizes ("1tb 2tb 4tb") shows the price of the smallest.
 * normaliseTitle: One spelling for the many ways shops write the same title: lower case, no Polish diacritics
 * ("Płyta" and "plyta" are the same word), "Wi-Fi" as "wifi", dashes as hyphens, a decimal comma as a dot,
 * and slashes, other commas, brackets and the like as spaces, so "32GB/5600" reads as two tokens. Dots stay,
 * because "M.2" and "4.0" need them.
 * hasTerm: Matches a term as a whole token, so that "7600" does not accept "7600X" and "5070" does not accept
 * "15070". Both sides are normalised first, and a space or a hyphen may stand between words and between a
 * number and its letters, so "B650M Pro RS" also matches "B650M-PRO-RS" and "550W" matches "550 W". A term
 * given as a regular expression is tested against the normalised title as it is, for spellings a plain token
 * cannot express.
 * matchesPart: Every `must` entry present and no `not` term present. An entry that is an array is satisfied
 * by any one of its spellings. Whole computers are refused for every part, because their titles name the
 * components inside them.
 * amountFromLabel: The amount in a złoty label, for a result whose `extracted_price` is missing. Polish shops
 * write "1 299,00" or "1.299,00", an English page "1,299.00". A separator followed by exactly three digits at
 * the end divides thousands; otherwise the last separator is the decimal one.
 * readResult: Sorts one result: an offer, or the reason it is not one. The price has to be stated in złoty:
 * `extracted_price` is a bare number, so it says nothing about the currency. When the label is in złoty but
 * the number is missing, the number is read from the label. Google marks second-hand listings with
 * `second_hand_condition`, which is a surer sign than any word in the title. The link falls back to `link`
 * when a result carries no `product_link`.
 * productOffers: The shops a product page lists. A search result names one shop per product, the product page
 * names all of them, each with its own title, price and a link to the shop. A used or refurbished offer is
 * marked in the shop's tags or details.
 * productCandidates: The search results worth opening, best first. A result that already matches the part
 * comes first. Google often shortens a title until the size or the speed is gone ("Crucial Pamięć DDR5 Pro
 * 5600"), so a result that names the part's first term and half of the rest is worth opening as well: its
 * shops state full titles, and each of them still has to match. Among equals, a result near the last
 * confirmed price goes first, because that is the part and not an accessory for it.
 * mergeOffers: Offers of the search page and of the product pages, one per shop: the cheapest. The same shop
 * twice is one opinion about the price, not two.
 * median: The middle value. With an even count this takes the lower of the two middle values rather than
 * averaging them, so a band only ever holds a price that a shop actually displayed.
 * bandFromResponse: Turns a response into a band for one part, or null when too few offers survive. A null
 * keeps the previous record rather than publishing a guess. The band runs from the lowest credible offer to
 * the median, which is the same meaning the hand-checked figures have: lowest sensible and typical. Every
 * record needs at least one https source, so when no offer carries a usable link the band points at the
 * Google Shopping search it came from.
 * describeMiss: Why a response gave no band, as one log line: how many results came back, how many were new
 * Polish offers in złoty, how many matched the part, why the rest were dropped (with a few of the price
 * labels refused, so a change in the feed's currency or format shows), the matched offers with their prices
 * and which of them the outlier check removed, and a few titles that did not match. That is enough to tell a
 * too strict query from a part that shops have stopped listing, without spending another search.
 * count: Why results were not offers, with a few of the price labels refused.
 * shoppingSearch: The Polish Google Shopping search for a query, used as a source of last resort.
 * implausibleStep: Why a new band cannot follow the previous record, or null when it may. Both ends are
 * checked: the low end guards against a single bad offer, the typical price against a whole set of wrong
 * matches. A previous figure of zero (a part that comes free in the box) gives nothing to compare with on
 * that end.
 * bandsDiffer: True when a refresh changed a number, which is what is worth a commit.
 * mergeRefresh: Applies a run to the records. `outcomes` holds one { id, band, readOn } per part the run got an
 * answer for, with a null band where too few offers survived: that part keeps its record, date included, so
 * it ages out rather than being refreshed on no evidence. A band that moves a confirmed price too far is held
 * the same way and listed in `held`, unless the old price is past the age limit: it is then no measure for the
 * new one, and the part comes back on as many shops as a part with no price. A part with no price comes back on a band, and the tier follows the new
 * typical price through `tierFor`.
 * planQueue: Picks the parts one run searches. Priced parts come first, the oldest check first, so the prices
 * closest to the age limit are refreshed before anything else; parts with no price follow. The run never
 * spends more than the account has left, less a reserve, so the plan's monthly cap is never reached.
 * `searchesLeft` is null when the account could not be read: the cap still holds. A price checked on
 * `checkedBefore` or later is left alone. `allowance` is what the run may spend in all, product pages included.
 * refusalReason: Why a run must not be written, or null when it may. Only a run that refreshed nothing is
 * thrown away. A part that missed keeps its previous record and date either way, and a part that got a band
 * passed the offer count and jump checks, so keeping the parts that did refresh cannot overwrite good data.
 * shortfall: A note when most searched priced parts missed, which points at the matching or the feed.
 */

export const MIN_OFFERS = 3;

export const RESTORE_MIN_OFFERS = 5;

const MIN_REFRESHED_SHARE = 0.5;

export const MAX_SEARCHES_PER_RUN = 90;

export const PRODUCT_PAGES_PER_PART = 2;

export const MIN_DAYS_BETWEEN_CHECKS = 10;

export const SEARCH_RESERVE = 5;

const OUTLIER_LOW = 0.6;
const OUTLIER_HIGH = 1.6;

const CONDITION_WORDS = [
  'używan',
  'uzywan',
  'outlet',
  'odnawian',
  'refurb',
  'renewed',
  'poleasing',
  'powystawow',
  'open box',
  'uszkodz',
  'ze zwrotu',
  '(u)',
];

const WHOLE_MACHINES = [
  'komputer',
  'laptop',
  'notebook',
  'desktop',
  'workstation',
  'stacja robocza',
];

const MEMORY_OR_DRIVE_SIZE = /\d\s*(?:gb|tb)(?![a-z0-9])/;

const SEVERAL_SIZES = /(?<![\d.])(\d+) ?tb(?![a-z]).* (?!\1 ?tb)\d+ ?tb(?![a-z])/;

export const CATEGORY_NOT = {
  cpu: [
    'RTX',
    'GTX',
    'GeForce',
    'RX',
    'SSD',
    'HDD',
    'NVMe',
    'Windows',
    'płyta',
    'zestaw',
    MEMORY_OR_DRIVE_SIZE,
  ],
  gpu: ['Ryzen', 'Core i3', 'Core i5', 'Core i7', 'Core i9', 'Core Ultra', 'SSD', 'Windows'],
  motherboard: ['RTX', 'GeForce', 'zestaw'],
  psu: ['obudowa', 'RTX', 'GeForce'],
  storage: [SEVERAL_SIZES],
  case: ['zasilacz', 'RTX', 'GeForce', 'Ryzen', 'I/O Panel', 'I/O Kit', 'riser', 'uchwyt', 'filtr'],
  cooler: ['Ryzen', 'Core i5', 'Core i7', 'Core Ultra'],
};

const MAX_STEP_UP = 1.4;
const MAX_STEP_DOWN = 0.7;

const FOREIGN_MARKETPLACES = [
  'ebay',
  'aliexpress',
  'temu',
  'alibaba',
  'wish',
  'microless',
  'ubuy',
  'desertcart',
  'made-in-china',
  'nbb.com',
];

const FOREIGN_DOMAIN = /\.(?:at|cz|de|ee|es|fr|hu|it|lt|lv|nl|ro|sk|uk)(?![a-z])/;

const STALE_SHOPS = ['ovolt'];

const PRICE_COMPARISONS = ['ceneo', 'skapiec'];

const SOLD_OUT = /niedostepn|brak w magazynie/;

export function normaliseTitle(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .replace(/Ł/g, 'L')
    .toLowerCase()
    .replace(/(?<=\d),(?=\d)/g, '.')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/wi[\s-]?fi/g, 'wifi')
    .replace(/[/\\,;:|+()[\]{}"'!?*_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const wordPattern = (word) =>
  word
    .split(/(?<=[a-z])(?=\d)|(?<=\d)(?=[a-z])/)
    .map((piece) => piece.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .join('[\\s-]*');

function hasTerm(title, term) {
  const text = normaliseTitle(title);
  if (term instanceof RegExp) return term.test(text);
  const pattern = normaliseTitle(term).split(' ').map(wordPattern).join('[\\s-]*');
  return new RegExp(`(?<![a-z0-9])${pattern}(?![a-z0-9])`).test(text);
}

export function matchesPart(title, { must = [], not = [] }) {
  const present = (entry) =>
    Array.isArray(entry) ? entry.some((term) => hasTerm(title, term)) : hasTerm(title, entry);
  return must.every(present) && ![...not, ...WHOLE_MACHINES].some((term) => hasTerm(title, term));
}

const ZLOTY = /(?<![a-z])(?:zl|pln|zlotych)(?![a-z])/;

export function amountFromLabel(label) {
  const digits = String(label ?? '')
    .replace(/[\s\u00a0\u202f]/g, '')
    .match(/\d[\d.,]*/)?.[0]
    ?.replace(/[.,]+$/, '');
  if (!digits) return null;
  const last = Math.max(digits.lastIndexOf(','), digits.lastIndexOf('.'));
  const decimal = last >= 0 && digits.length - last - 1 !== 3;
  const whole = (decimal ? digits.slice(0, last) : digits).replace(/[.,]/g, '');
  const amount = Number(decimal ? `${whole}.${digits.slice(last + 1)}` : whole);
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}

function readResult(result) {
  const label = String(result?.price ?? '');
  if (!ZLOTY.test(normaliseTitle(label))) return { reason: 'currency', label };
  const extracted = result.extracted_price;
  const price =
    typeof extracted === 'number' && Number.isFinite(extracted) && extracted > 0
      ? extracted
      : amountFromLabel(label);
  if (price === null) return { reason: 'price', label };
  if (result.second_hand_condition) return { reason: 'second-hand' };
  return {
    offer: {
      title: String(result.title ?? ''),
      price,
      source: String(result.source ?? ''),
      url: String(result.product_link ?? result.link ?? ''),
    },
  };
}

const isUsable = (offer, query) => isNewPolishOffer(offer) && matchesPart(offer.title, query);

function withoutTracking(address) {
  if (!URL.canParse(address)) return address;
  const url = new URL(address);
  for (const key of [...url.searchParams.keys()]) {
    if (/^(?:utm_|srsltid$|gclid$)/.test(key)) url.searchParams.delete(key);
  }
  return url.toString();
}

export function productOffers(response) {
  const stores = response?.product_results?.stores;
  return (Array.isArray(stores) ? stores : []).flatMap((store) => {
    const { offer } = readResult({ ...store, source: store?.name });
    if (!offer) return [];
    const notes = [...(store.tags ?? []), ...(store.details_and_offers ?? [])].join(' ');
    if (!isNewPolishOffer({ ...offer, title: `${offer.title} ${notes}` })) return [];
    if (SOLD_OUT.test(normaliseTitle(notes))) return [];
    return [{ ...offer, url: withoutTracking(offer.url) }];
  });
}

export function productCandidates(response, query, previous) {
  const near = (price) =>
    previous?.min > 0 &&
    price >= previous.min * MAX_STEP_DOWN &&
    price <= previous.max * MAX_STEP_UP;
  return resultsOf(response)
    .flatMap((result, order) => {
      const { offer } = readResult(result ?? {});
      const token = result?.immersive_product_page_token;
      if (!offer || !token || !isNewPolishOffer(offer)) return [];
      if (!matchesPart(offer.title, { not: query.not })) return [];
      const present = query.must.map((entry) => matchesPart(offer.title, { must: [entry] }));
      const share = present.filter(Boolean).length / present.length;
      if (!present[0] || share < 0.5) return [];
      const rank = [share === 1, near(offer.price), Boolean(result.multiple_sources), share];
      return [{ token, title: offer.title, order, rank: rank.map(Number) }];
    })
    .sort((a, b) => {
      const at = a.rank.findIndex((value, index) => value !== b.rank[index]);
      return at < 0 ? a.order - b.order : b.rank[at] - a.rank[at];
    });
}

export function mergeOffers(offers) {
  const cheapest = new Map();
  for (const offer of offers) {
    const shop = offer.source.toLowerCase().trim() || offer.url;
    const known = cheapest.get(shop);
    if (!known || offer.price < known.price) cheapest.set(shop, offer);
  }
  return [...cheapest.values()];
}

const resultsOf = (response) =>
  Array.isArray(response?.shopping_results) ? response.shopping_results : [];

export function extractOffers(response) {
  return resultsOf(response).flatMap((result) => {
    const { offer } = readResult(result ?? {});
    return offer ? [offer] : [];
  });
}

export function isNewPolishOffer(offer) {
  const title = offer.title.toLowerCase();
  const source = offer.source.toLowerCase();
  if (CONDITION_WORDS.some((word) => title.includes(word))) return false;
  if (FOREIGN_DOMAIN.test(source)) return false;
  return ![...FOREIGN_MARKETPLACES, ...PRICE_COMPARISONS, ...STALE_SHOPS].some((name) =>
    source.includes(name),
  );
}

export function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor((sorted.length - 1) / 2)];
}

export function rejectOutliers(offers) {
  if (offers.length === 0) return [];
  const middle = median(offers.map((offer) => offer.price));
  return offers.filter(
    (offer) => offer.price >= middle * OUTLIER_LOW && offer.price <= middle * OUTLIER_HIGH,
  );
}

export function bandFromResponse(response, query, minOffers = MIN_OFFERS, products = []) {
  const found = [...extractOffers(response), ...products.flatMap(productOffers)];
  const offers = mergeOffers(rejectOutliers(found.filter((offer) => isUsable(offer, query))));
  if (offers.length < minOffers) return null;

  const prices = offers.map((offer) => offer.price);
  const typical = median(prices);
  const sources = [...offers]
    .sort((a, b) => Math.abs(a.price - typical) - Math.abs(b.price - typical))
    .filter((offer) => /^https:\/\//.test(offer.url))
    .slice(0, 3)
    .map((offer) => ({ label: offer.source || 'Google Shopping', url: offer.url }));
  if (sources.length === 0) sources.push(shoppingSearch(query.q));

  return {
    min: Math.round(Math.min(...prices)),
    max: Math.round(typical),
    sources,
    shops: offers.length,
  };
}

export function describeMiss(response, query, products = []) {
  const results = resultsOf(response);
  const read = results.map((result) => readResult(result ?? {}));
  const priced = read.flatMap(({ offer }) => (offer ? [offer] : []));
  const stores = products.flatMap(productOffers);
  const offers = [...priced.filter(isNewPolishOffer), ...stores];
  const matching = offers.filter((offer) => matchesPart(offer.title, query));
  const kept = rejectOutliers(matching);

  const count = (reason) => read.filter((entry) => entry.reason === reason).length;
  const dropped = [
    ['other currency', count('currency')],
    ['no price', count('price')],
    ['second-hand', count('second-hand')],
    ['used or foreign', priced.length + stores.length - offers.length],
  ]
    .filter(([, n]) => n > 0)
    .map(([name, n]) => `${n} ${name}`);
  const labels = [
    ...new Set(read.filter((entry) => entry.label !== undefined).map((entry) => entry.label)),
  ]
    .slice(0, 3)
    .map((label) => JSON.stringify(label.slice(0, 20)));
  if (labels.length > 0) dropped.push(`labels ${labels.join(', ')}`);

  const quote = (offer) => JSON.stringify(offer.title.slice(0, 70));
  const matched = matching
    .map((offer) => `${quote(offer)} ${offer.price}${kept.includes(offer) ? '' : ' (outlier)'}`)
    .join(', ');
  const examples = offers
    .filter((offer) => !matchesPart(offer.title, query))
    .slice(0, 3)
    .map(quote)
    .join(', ');
  return (
    `${results.length} results, ${offers.length} new in zł, ${matching.length} matching` +
    `, ${mergeOffers(kept).length} shops after outliers` +
    (products.length > 0 ? `; ${products.length} product pages with ${stores.length} shops` : '') +
    (dropped.length > 0 ? `; dropped: ${dropped.join(', ')}` : '') +
    (matched ? `; matched: ${matched}` : '') +
    (examples ? `; unmatched: ${examples}` : '')
  );
}

export function shoppingSearch(q) {
  const url = new URL('https://www.google.pl/search');
  url.search = new URLSearchParams({ tbm: 'shop', hl: 'pl', gl: 'pl', q: q ?? '' }).toString();
  return { label: 'Google Shopping', url: url.toString() };
}

export function implausibleStep(previous, band) {
  if (previous.min === null || previous.max === null) return null;
  const ends = [
    ['low end', previous.min, band.min],
    ['typical price', previous.max, band.max],
  ];
  for (const [name, before, after] of ends) {
    if (before <= 0) continue;
    const ratio = after / before;
    if (ratio > MAX_STEP_UP || ratio < MAX_STEP_DOWN) {
      return `${name} ${before} -> ${after} zł (x${ratio.toFixed(2)})`;
    }
  }
  return null;
}

export function bandsDiffer(previous, next) {
  return previous.min !== next.min || previous.max !== next.max;
}

export function mergeRefresh(records, outcomes, { today, tierFor, isExpired = () => false }) {
  const next = structuredClone(records);
  const summary = {
    refreshed: 0,
    pricedRefreshed: 0,
    changed: [],
    restored: [],
    retiered: [],
    held: [],
  };

  for (const { id, band, readOn = today } of outcomes) {
    if (!band) continue;
    const previous = records[id];
    const jump = implausibleStep(previous, band);
    const outdated = isExpired(previous, readOn) && band.shops >= RESTORE_MIN_OFFERS;
    if (jump && !outdated) {
      summary.held.push(`${id}: ${jump}`);
      continue;
    }
    const restored = previous.min === null;
    const tier = previous.tier ? tierFor(id, previous.tier, band.max) : undefined;

    next[id] = {
      min: band.min,
      max: band.max,
      ...(tier ? { tier } : {}),
      checkedAt: readOn,
      sources: band.sources,
    };

    summary.refreshed += 1;
    if (restored) summary.restored.push(id);
    else {
      summary.pricedRefreshed += 1;
      if (bandsDiffer(previous, band)) summary.changed.push(id);
    }
    if (tier && tier !== previous.tier) summary.retiered.push(`${id}: ${previous.tier} -> ${tier}`);
  }

  return { next, ...summary };
}

export function planQueue(
  records,
  queries,
  {
    searchesLeft = null,
    cap = MAX_SEARCHES_PER_RUN,
    reserve = SEARCH_RESERVE,
    checkedBefore = '9999-12-31',
  } = {},
) {
  const candidates = Object.entries(records)
    .filter(([id, record]) => !record.manual && queries[id])
    .filter(([, record]) => record.min === null || String(record.checkedAt ?? '') < checkedBefore)
    .sort(([, a], [, b]) => {
      const unpriced = Number(a.min === null) - Number(b.min === null);
      if (unpriced !== 0) return unpriced;
      return String(a.checkedAt ?? '').localeCompare(String(b.checkedAt ?? ''));
    });
  const allowance = Math.max(
    0,
    searchesLeft === null ? cap : Math.min(cap, searchesLeft - reserve),
  );
  const queue = candidates.slice(0, allowance);
  return { queue, deferred: candidates.length - queue.length, allowance };
}

export function refusalReason({ refreshed }) {
  if (refreshed === 0) return 'Nothing could be refreshed.';
  return null;
}

export function shortfall({ pricedRefreshed, pricedQueued }) {
  if (pricedQueued > 0 && pricedRefreshed < pricedQueued * MIN_REFRESHED_SHARE) {
    return `Only ${pricedRefreshed} of ${pricedQueued} searched priced parts were refreshed.`;
  }
  return null;
}

export function renderPricesModule(records) {
  const entries = Object.entries(records)
    .map(([id, record]) => `  ${JSON.stringify(id)}: ${JSON.stringify(record, null, 2)},`)
    .join('\n');

  return `import type { PriceRecord } from './price-types.ts';

/**
 * Price data for the catalogue, and the only place a price is written down.
 *
 * Generated: scripts/update-prices.mjs rewrites this file, so an edit by hand
 * has to keep this shape.
 *
 * \`min\` is the lowest sensible new retail price and \`max\` the typical price at
 * a mainstream shop, both in PLN. \`min\` and \`max\` are null when no credible
 * Polish price was found, and \`reason\` then says why. \`tier\` is where the part
 * sits in its category, and follows the price. Records marked \`manual\` are not
 * touched by the automated refresh.
 */
export const priceRecords: Record<string, PriceRecord> = {
${entries}
};
`;
}

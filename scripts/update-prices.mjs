#!/usr/bin/env node
/*
 * Refreshes the catalogue prices from Google Shopping results through SerpApi.
 *
 * Runs from .github/workflows/update-prices.yml. Without a SERPAPI_KEY it prints
 * a note and exits cleanly, so the workflow stays green until a key is added.
 *
 * Run it with: node --experimental-strip-types scripts/update-prices.mjs
 *
 * The free plan allows 250 searches a month and 50 an hour. Before searching, the
 * script reads how many searches the account has left (that read is free) and
 * spends at most MAX_SEARCHES_PER_RUN of them, oldest checks first, always
 * leaving a reserve, so the plan's cap is never reached and nothing is ever
 * billed. It waits between searches to stay under the hourly limit.
 *
 * The search page names one shop per product and often cuts the size or the speed
 * out of a title. When it gives too few offers, the script opens the product pages
 * that look like the part, which list every shop with its full title. Such a page
 * is one more search, and it counts against the same limit.
 *
 * With PRICE_RESPONSES_DIR set, a run keeps the offers it read there, one file per
 * part. With PRICE_REPLAY_DIR set, it reads those files instead of the network and
 * needs no key, so a change to the matching can be tried on real answers for free;
 * a price then carries the date on which its answer was read.
 *
 * A part keeps its previous record when too few offers match it, or when the
 * offers would move its price further than a real price moves between runs,
 * which is what a whole computer or a bundle in the results looks like. A part with no
 * price gets one back when enough reliable offers return, and a part's tier
 * follows its price. A run that refreshes nothing writes nothing and exits with
 * an error; otherwise it keeps what it found, and a run that stopped early still
 * exits with an error.
 * DELAY_MS: 75 seconds a search is 48 an hour, just inside the free plan's limit of 50.
 * search: Fetches one search. The key stays out of every log line and error message.
 * request: One call. A cached answer (the same call within an hour) is free.
 * slim: The part of an answer that the matching reads, without the tokens and the links to the account.
 * lookUp: The search page of a part and, when it is not enough, its product pages. A product page that fails is
 * skipped; a used-up quota then shows on the next search, which stops the run.
 * searchesLeft: Reads the searches the account has left. SerpApi does not count this call. Returns null when
 * the answer cannot be read; the per-run cap still applies.
 * stoppedBy: Usually the key or the quota, which the next search would hit as well.
 * refusal: A failed run writes nothing: the file keeps its good data, and the failure reaches the workflow
 * through the exit code.
 * The date has moved even where no number did. Skipping the write would leave a confirmed price to expire.
 * What was found is kept, but the run still reports the failure instead of passing for a complete one.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import {
  bandFromResponse,
  bandsDiffer,
  CATEGORY_NOT,
  describeMiss,
  implausibleStep,
  MAX_SEARCHES_PER_RUN,
  MIN_DAYS_BETWEEN_CHECKS,
  MIN_OFFERS,
  mergeRefresh,
  planQueue,
  PRODUCT_PAGES_PER_PART,
  productCandidates,
  refusalReason,
  renderPricesModule,
  RESTORE_MIN_OFFERS,
  shortfall,
} from './lib/price-matching.mjs';
import { priceQueries } from '../src/lib/parts/price-queries.ts';
import { tierAfter } from '../src/lib/parts/price-tiers.ts';
import { priceRecords } from '../src/lib/parts/prices.ts';
import { isPriceStale } from '../src/lib/parts/pricing.ts';
import { allParts } from '../src/lib/parts/selection.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = join(ROOT, 'src/lib/parts/prices.ts');
const ENDPOINT = process.env.SERPAPI_ENDPOINT ?? 'https://serpapi.com/search';
const ACCOUNT_ENDPOINT = process.env.SERPAPI_ACCOUNT_ENDPOINT ?? 'https://serpapi.com/account.json';
const MAX_SEARCHES = Number(process.env.PRICE_MAX_SEARCHES || MAX_SEARCHES_PER_RUN);

const DELAY_MS = Number(process.env.PRICE_DELAY_MS ?? 75_000);
const TIMEOUT_MS = 60_000;

const apiKey = process.env.SERPAPI_KEY;

const RESPONSES_DIR = process.env.PRICE_RESPONSES_DIR;
const REPLAY_DIR = process.env.PRICE_REPLAY_DIR;

if (!apiKey && !REPLAY_DIR) {
  console.log('SERPAPI_KEY is not set, so prices were not refreshed.');
  process.exit(0);
}

const today = new Date().toISOString().slice(0, 10);
let spent = 0;

async function request(params) {
  if (spent > 0) await sleep(DELAY_MS);
  spent += 1;
  const url = new URL(ENDPOINT);
  url.search = new URLSearchParams({ ...params, api_key: apiKey }).toString();

  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(`SerpApi answered ${response.status}: ${body?.error ?? 'no detail'}`);
  }
  return body;
}

const search = (query) =>
  request({
    engine: 'google_shopping',
    q: query,
    google_domain: 'google.pl',
    gl: 'pl',
    hl: 'pl',
    location: 'Warsaw,Masovian Voivodeship,Poland',
  });

const productPage = (token) =>
  request({ engine: 'google_immersive_product', page_token: token, more_stores: 'true' });

const pick = (source, keys) =>
  Object.fromEntries(
    keys.filter((key) => source?.[key] !== undefined).map((key) => [key, source[key]]),
  );

const slim = ({ response, products }) => ({
  readOn: today,
  response: {
    shopping_results: (response.shopping_results ?? []).map((result) => ({
      ...pick(result, ['title', 'source', 'price', 'extracted_price', 'product_link', 'link']),
      ...pick(result, ['second_hand_condition', 'multiple_sources']),
    })),
  },
  products: products.map((page) => ({
    product_results: {
      title: page.product_results?.title,
      stores: (page.product_results?.stores ?? []).map((store) =>
        pick(store, [
          'name',
          'title',
          'link',
          'price',
          'extracted_price',
          'tags',
          'details_and_offers',
        ]),
      ),
    },
  })),
});

async function lookUp(id, query, record, minOffers, allowance) {
  if (REPLAY_DIR) {
    const saved = await readFile(join(REPLAY_DIR, `${id}.json`), 'utf8').catch(() => null);
    return saved ? JSON.parse(saved) : null;
  }
  const answer = { readOn: today, response: await search(query.q), products: [] };
  const pages = productCandidates(answer.response, query, record).slice(0, PRODUCT_PAGES_PER_PART);
  for (const { token } of pages) {
    const band = bandFromResponse(answer.response, query, minOffers, answer.products);
    if (band && !implausibleStep(record, band)) break;
    if (spent >= allowance) break;
    const page = await productPage(token).catch((error) => {
      console.log(`  ${id}: a product page could not be read. ${error.message}`);
      return null;
    });
    if (page) answer.products.push(page);
  }
  if (RESPONSES_DIR) {
    await mkdir(RESPONSES_DIR, { recursive: true });
    await writeFile(join(RESPONSES_DIR, `${id}.json`), JSON.stringify(slim(answer), null, 1));
  }
  return answer;
}

async function searchesLeft() {
  const url = new URL(ACCOUNT_ENDPOINT);
  url.search = new URLSearchParams({ api_key: apiKey }).toString();
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok) return null;
    const account = await response.json();
    const left = account.total_searches_left ?? account.plan_searches_left;
    return Number.isFinite(left) ? left : null;
  } catch {
    return null;
  }
}

const categoryOf = new Map(allParts.map((part) => [part.id, part.category]));

const left = REPLAY_DIR ? null : await searchesLeft();
if (REPLAY_DIR) console.log(`Reading the answers saved in ${REPLAY_DIR}; nothing is searched.`);
else
  console.log(
    left === null
      ? `Could not read the searches left; spending at most ${MAX_SEARCHES}.`
      : `The account has ${left} searches left this month; spending at most ${MAX_SEARCHES}.`,
  );

const checkedBefore = new Date(Date.now() - MIN_DAYS_BETWEEN_CHECKS * 86_400_000)
  .toISOString()
  .slice(0, 10);
const { queue, deferred, allowance } = planQueue(priceRecords, priceQueries, {
  searchesLeft: left,
  cap: REPLAY_DIR ? Infinity : MAX_SEARCHES,
  checkedBefore,
});
if (queue.length === 0) {
  console.log('::notice::Nothing to search: no searches to spare, or every price is recent.');
  process.exit(0);
}

console.log(
  `Up to ${queue.length} parts, the oldest checks first; ${deferred} wait for the next run.`,
);

const outcomes = [];
let pricedQueued = 0;
let stoppedBy = null;

for (const [id, record] of queue) {
  if (spent >= allowance) break;

  const restoring = record.min === null;
  const minOffers = restoring ? RESTORE_MIN_OFFERS : MIN_OFFERS;
  const base = priceQueries[id];
  const query = {
    ...base,
    not: [...(base.not ?? []), ...(CATEGORY_NOT[categoryOf.get(id)] ?? [])],
  };

  let answer;
  try {
    answer = await lookUp(id, query, record, minOffers, allowance);
  } catch (error) {
    stoppedBy = `Stopped at ${id}: ${error.message}`;
    console.error(stoppedBy);
    break;
  }
  if (!answer) continue;
  if (!restoring) pricedQueued += 1;

  const { response, products, readOn } = answer;
  const band = bandFromResponse(response, query, minOffers, products);
  if (!band) {
    console.log(`  ${id}: too few matching offers, keeping ${record.checkedAt}`);
    console.log(`    ${describeMiss(response, query, products)}`);
  } else if (restoring) console.log(`  ${id}: price restored at ${band.min}-${band.max}`);
  else if (bandsDiffer(record, band)) {
    console.log(`  ${id}: ${record.min}-${record.max} -> ${band.min}-${band.max}`);
  }
  if (band && implausibleStep(record, band)) {
    console.log(`    ${describeMiss(response, query, products)}`);
  }
  outcomes.push({ id, band, readOn });
}

console.log(`${spent} searches spent on ${outcomes.length} parts.`);

const run = mergeRefresh(priceRecords, outcomes, {
  today,
  tierFor: (id, tier, price) => tierAfter(categoryOf.get(id), tier, price),
  isExpired: (record, readOn) => isPriceStale(record.checkedAt, Date.parse(readOn)),
});

console.log(
  `${run.pricedRefreshed} of ${pricedQueued} priced parts refreshed, ${run.changed.length} changed, ` +
    `${run.restored.length} restored, ${run.retiered.length} moved tier.`,
);
for (const move of run.retiered) console.log(`  tier ${move}`);
for (const hold of run.held) console.log(`::warning::Held, check by hand: ${hold}`);

const refusal = refusalReason(run);
if (refusal) {
  console.error(`::error::Prices left unchanged. ${refusal}${stoppedBy ? ` ${stoppedBy}` : ''}`);
  process.exit(1);
}

await writeFile(OUTPUT, renderPricesModule(run.next));

const short = shortfall({ ...run, pricedQueued });
if (short) console.log(`::warning::${short} The rest keep their previous check.`);

if (stoppedBy) {
  console.error(`::error::The refresh stopped early. ${stoppedBy}`);
  process.exitCode = 1;
}

/* build3d: The rules behind the 3D assembly page, checked without a browser: the order of the steps for every
   set of options, the judgement of practice mode, the score and its record, the texts in both languages, and
   the CPU socket geometry of AM5, AM4 and Intel LGA.
   Order: Practice mode and the guide have to agree. Walking the steps in order must never be called too early,
   or the page would contradict itself. */
import { Box3, MeshStandardMaterial, Vector3 } from 'three';
import { buildBoard } from '../src/components/build3d/scene/board.ts';
import { layoutFor } from '../src/components/build3d/scene/layout.ts';
import { buildCpu } from '../src/components/build3d/scene/parts.ts';
import { build3dTexts } from '../src/i18n/build3d/index.ts';
import { partInfo } from '../src/lib/build3d/info.ts';
import { optionsFromBuild } from '../src/lib/build3d/from-build.ts';
import { defaultOptions, parseQuery } from '../src/lib/build3d/options.ts';
import {
  checkMove,
  correctPlace,
  parseRecord,
  partNames,
  partsFor,
  placesFor,
  score,
  updateRecord,
} from '../src/lib/build3d/practice.ts';
import { buildSteps, sources } from '../src/lib/build3d/steps.ts';
import { getGuide } from '../src/lib/guides.ts';

const results = [];
const check = (name, passed, detail = '') => {
  results.push(passed);
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${name}${detail ? ` (${detail})` : ''}`);
};
const ids = (options) => buildSteps(options).map((step) => step.id);
const before = (list, a, b) => list.indexOf(a) >= 0 && list.indexOf(a) < list.indexOf(b);

const air = ids(defaultOptions);
const aio = ids({ ...defaultOptions, cooler: 'aio' });
const itx = { ...defaultOptions, formFactor: 'Mini-ITX' };

check('fifteen steps, each once', air.length === 15 && new Set(air).size === 15, air.join(' '));
check(
  'the CPU opens the build and the check closes it',
  air[0] === 'cpu' && air.at(-1) === 'check',
);
check(
  'paste between the CPU and the cooler',
  before(air, 'cpu', 'paste') && before(air, 'paste', 'cooler'),
);
check(
  'an air cooler goes on before the board enters the case',
  before(air, 'cooler', 'motherboard'),
);
check(
  'a liquid cooler goes on after the board is in the case',
  before(aio, 'motherboard', 'paste') && before(aio, 'paste', 'cooler'),
  aio.join(' '),
);
check('standoffs and I/O shield before the board', before(air, 'case', 'motherboard'));
check(
  'cables at the board before the graphics card, its own cable after',
  ['atx24', 'eps', 'front-panel', 'ssd'].every((id) => before(air, id, 'gpu')) &&
    before(air, 'gpu', 'gpu-power'),
);

for (const [name, options] of Object.entries({
  'ATX, air': defaultOptions,
  'ATX, AM4': { ...defaultOptions, socket: 'AM4' },
  'ATX, LGA': { ...defaultOptions, socket: 'LGA' },
  'ATX, liquid 240': { ...defaultOptions, cooler: 'aio', radiatorSize: 240 },
  'ATX, liquid 360': { ...defaultOptions, cooler: 'aio', radiatorSize: 360 },
  'Micro-ATX, air': { ...defaultOptions, formFactor: 'Micro-ATX' },
  'Mini-ITX, liquid 240': { ...itx, cooler: 'aio', radiatorSize: 240 },
  'Mini-ITX, liquid 360': { ...itx, cooler: 'aio', radiatorSize: 360 },
})) {
  const done = new Set();
  const refused = partsFor(options).filter((part) => {
    const result = checkMove(part, correctPlace[part], done, options);
    done.add(part);
    return !result.ok;
  });
  check(
    `practice accepts the order of the guide: ${name}`,
    refused.length === 0,
    refused.join(' '),
  );
  const offered = placesFor(options).map((place) => place.id);
  check(
    `every correct place is offered: ${name}`,
    partsFor(options).every((part) => offered.includes(correctPlace[part])),
  );
}

const nothing = new Set();
const adjacent = checkMove('ram', 'dimm-adjacent', nothing);
check(
  'memory side by side is a wrong place and says why',
  !adjacent.ok &&
    adjacent.reason === 'place' &&
    /kanał/.test(adjacent.message.pl) &&
    /channel/.test(adjacent.message.en),
);
const epsInCard = checkMove('eps', 'gpu-socket', nothing);
check(
  'the CPU cable is refused by the card',
  !epsInCard.ok && /CPU cable/.test(epsInCard.message.en),
);
const early = checkMove('gpu', 'pcie-top', nothing);
check(
  'the card before the board is too early',
  !early.ok && early.reason === 'early' && early.needs === 'motherboard',
);
check(
  'liquid cooling waits for the case, air cooling does not',
  checkMove('paste', 'cpu-lid', new Set(['cpu'])).ok &&
    !checkMove('paste', 'cpu-lid', new Set(['cpu']), { ...defaultOptions, cooler: 'aio' }).ok,
);
check(
  'Mini-ITX offers no slots it does not have',
  !placesFor(itx).some((place) => ['dimm-adjacent', 'pcie-low'].includes(place.id)),
);
check(
  'no wrong move goes without an explanation',
  partsFor().every((part) =>
    placesFor(defaultOptions).every((place) => {
      const result = checkMove(part, place.id, new Set(partsFor()));
      return result.ok || (result.message.pl.length > 20 && result.message.en.length > 20);
    }),
  ),
);

const tally = score([
  { part: 'cpu', ok: true },
  { part: 'ram', ok: false },
  { part: 'ram', ok: true },
]);
check('only a first try counts', tally.firstTry === 1 && tally.mistakes === 1);
const first = updateRecord(null, 9, 14);
const second = updateRecord(first, 7, 14);
check('the record keeps the best result', second.best === 9 && second.runs === 2);
check('the record survives storage', parseRecord(JSON.stringify(second))?.best === 9);
check(
  'a damaged record is ignored',
  [null, '', '{', 'null', '{"best":"x"}', '{"best":-1,"total":14,"runs":1}'].every(
    (raw) => parseRecord(raw) === null,
  ),
);

check(
  'the address opens a step and brings the saved build',
  parseQuery('?krok=gpu').step === 'gpu' &&
    parseQuery('').step === null &&
    parseQuery('?zestaw=moj').savedBuild,
);
check(
  'an empty build gives the default scene',
  JSON.stringify(optionsFromBuild({})) === JSON.stringify(defaultOptions),
);
const fromAm4 = optionsFromBuild({ motherboard: 'b550-a-pro', cpu: 'ryzen-5-5600' });
const fromAm5 = optionsFromBuild({ motherboard: 'tuf-b650-plus-wifi', cpu: 'ryzen-5-7600' });
const fromLga1700 = optionsFromBuild({ motherboard: 'prime-b760m-a', cpu: 'core-i5-14600k' });
const fromLga1851 = optionsFromBuild({ motherboard: 'z890-tomahawk', cpu: 'core-ultra-5-245k' });
const fromCpuAm4 = optionsFromBuild({ cpu: 'ryzen-5-5600' });
const fromCpuLga = optionsFromBuild({ cpu: 'core-i5-14600k' });
const fromCpuAm5 = optionsFromBuild({ cpu: 'ryzen-5-7600' });
const fromBoardWins = optionsFromBuild({ motherboard: 'b550-a-pro', cpu: 'core-i5-14600k' });
check(
  'socket follows the board for AM4, AM5, LGA1700 and LGA1851 builds',
  fromAm4.socket === 'AM4' &&
    fromAm5.socket === 'AM5' &&
    fromLga1700.socket === 'LGA' &&
    fromLga1851.socket === 'LGA' &&
    fromBoardWins.socket === 'AM4',
  [fromAm4.socket, fromAm5.socket, fromLga1700.socket, fromLga1851.socket].join(' '),
);
check(
  'socket falls back to the CPU when there is no board',
  fromCpuAm4.socket === 'AM4' && fromCpuLga.socket === 'LGA' && fromCpuAm5.socket === 'AM5',
  [fromCpuAm4.socket, fromCpuLga.socket, fromCpuAm5.socket].join(' '),
);
const cpuStepAm4 = buildSteps({ ...defaultOptions, socket: 'AM4' }).find(
  (step) => step.id === 'cpu',
);
const cpuStepLga = buildSteps({ ...defaultOptions, socket: 'LGA' }).find(
  (step) => step.id === 'cpu',
);
const cpuStepAm5 = buildSteps({ ...defaultOptions, socket: 'AM5' }).find(
  (step) => step.id === 'cpu',
);
const am4Text = (lang) =>
  [cpuStepAm4.where[lang], cpuStepAm4.how[lang], cpuStepAm4.done[lang], cpuStepAm4.mistake[lang]]
    .join(' ')
    .toLowerCase();
check(
  'the AM4 CPU step has no load frame and describes the pins on the CPU',
  !am4Text('pl').includes('ramk') &&
    !am4Text('en').includes('frame') &&
    am4Text('pl').includes('piny') &&
    am4Text('en').includes('pins') &&
    cpuStepLga.how.en.includes('frame') &&
    cpuStepAm5.how.en.includes('frame'),
);

const matCache = new Map();
const materialHandler = {
  get(_, prop) {
    if (!matCache.has(prop)) matCache.set(prop, new MeshStandardMaterial());
    return matCache.get(prop);
  },
};
const fakeMaterials = new Proxy({}, materialHandler);
const boardAm5 = buildBoard(layoutFor({ ...defaultOptions, socket: 'AM5' }), fakeMaterials);
const boardLga = buildBoard(layoutFor({ ...defaultOptions, socket: 'LGA' }), fakeMaterials);
const boardAm4 = buildBoard(layoutFor({ ...defaultOptions, socket: 'AM4' }), fakeMaterials);
check(
  'AM4 has no steel load frame in the scene while AM5 and LGA do',
  boardAm4.frame === null &&
    boardAm4.lever !== null &&
    boardAm5.frame !== null &&
    boardLga.frame !== null,
);
const measure = (socket) => {
  const box = new Box3().setFromObject(buildCpu(fakeMaterials, socket));
  const size = box.getSize(new Vector3());
  return { box, size };
};
const cpuAm5Box = measure('AM5');
const cpuLgaBox = measure('LGA');
const cpuAm4Box = measure('AM4');
check(
  'all three CPUs share the same lid height, LGA is rectangular and AM4 has underside pins',
  Math.abs(cpuAm5Box.box.max.z - 0.402) < 0.01 &&
    Math.abs(cpuLgaBox.box.max.z - 0.402) < 0.01 &&
    Math.abs(cpuAm4Box.box.max.z - 0.402) < 0.01 &&
    cpuLgaBox.size.y > cpuLgaBox.size.x + 0.5 &&
    cpuAm4Box.box.min.z < -0.1 &&
    cpuAm5Box.box.min.z > -0.02,
);
const from240 = optionsFromBuild({ cooler: 'liquid-freezer-iii-240' });
const from360 = optionsFromBuild({ cooler: 'liquid-freezer-iii-360' });
const from420 = optionsFromBuild({ cooler: 'liquid-freezer-iii-420' });
const fromAir = optionsFromBuild({ cooler: 'nh-d15-g2' });
check(
  'radiator size follows the chosen cooler, with 420 mm drawn as 360 mm',
  from240.cooler === 'aio' &&
    from240.radiatorSize === 240 &&
    from360.cooler === 'aio' &&
    from360.radiatorSize === 360 &&
    from420.cooler === 'aio' &&
    from420.radiatorSize === 360 &&
    fromAir.cooler === 'air' &&
    fromAir.radiatorSize === 240,
);
const step240 = buildSteps({ ...defaultOptions, cooler: 'aio', radiatorSize: 240 }).find(
  (step) => step.id === 'cooler',
);
const step360 = buildSteps({ ...defaultOptions, cooler: 'aio', radiatorSize: 360 }).find(
  (step) => step.id === 'cooler',
);
check(
  'the liquid cooler step names the radiator size in both languages',
  Boolean(step240?.where.pl.includes('240 mm')) &&
    Boolean(step240?.where.en.includes('240 mm')) &&
    Boolean(step360?.where.pl.includes('360 mm')) &&
    Boolean(step360?.where.en.includes('360 mm')),
);

const all = [
  ...buildSteps(),
  ...buildSteps({ ...defaultOptions, socket: 'AM4' }),
  ...buildSteps({ ...defaultOptions, socket: 'LGA' }),
  ...buildSteps({ ...itx, cooler: 'aio', radiatorSize: 240 }),
  ...buildSteps({ ...defaultOptions, cooler: 'aio', radiatorSize: 360 }),
];
check(
  'every step points at a real step of a guide',
  all.every((step) => getGuide(step.guide.slug)?.steps.some((item) => item.id === step.guide.step)),
);
check(
  'every step answers all four questions in both languages',
  all.every((step) =>
    ['title', 'where', 'how', 'done', 'mistake'].every(
      (key) => step[key].pl.trim() && step[key].en.trim(),
    ),
  ),
);
check(
  'sources are https links',
  Object.values(sources).every(({ url }) => url.startsWith('https://')),
);

const shape = (value) =>
  typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, shape(inner)]))
    : typeof value;
const texts = { pl: build3dTexts('pl'), en: build3dTexts('en') };
check(
  'both languages hold the same texts',
  JSON.stringify(shape(texts.pl)) === JSON.stringify(shape(texts.en)),
);
check(
  'no em dash in the texts of the page',
  !JSON.stringify([texts, all, partInfo, partNames, placesFor(defaultOptions)]).includes('\u2014'),
);

const passed = results.filter(Boolean).length;
console.log(`\n${passed}/${results.length} checks passed`);
process.exit(passed === results.length ? 0 : 1);

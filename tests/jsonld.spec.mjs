import { serializeJsonLd } from '../src/lib/json-ld.ts';

/*
 * Structured data is printed inside an inline <script>. A value that holds
 * "</script>" must not be able to close that tag, and the escaped output must
 * still parse back to the same data.
 *
 *   npm run test:jsonld
 */

let failed = 0;
const check = (name, ok) => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`);
  if (!ok) failed++;
};

const hostile = '</script><script>alert(1)</script>';
const data = { '@type': 'Article', headline: hostile, note: 'a & b > c \u2028 \u2029' };
const out = serializeJsonLd(data);

check('no closing script tag in the output', !/<\/script/i.test(out));
check('no raw < > or & in the output', !/[<>&]/.test(out));
check('no raw U+2028 or U+2029 in the output', !/[\u2028\u2029]/.test(out));
check(
  'the output parses back to the same data',
  JSON.stringify(JSON.parse(out)) === JSON.stringify(data),
);

console.log(failed ? `${failed} failed` : '4/4 passed');
process.exit(failed ? 1 : 0);

/* BASE: The 3D assembly page in a browser, with and without WebGL. The browser is started without 3D support
   first, because that path must work on its own: the drawings stand in for the scene and every step, the
   practice mode and the parts list stay usable, by keyboard as well.
   With 3D: The software renderer is enough to prove that the scene starts, follows the steps and draws
   nothing while nobody touches it.
   three.js: Besides this page only the home page on a computer with a mouse and the configurator may fetch it, so
   the home page on a phone and a guide are watched too, and the wide home page must be there before it starts.
   Floating buttons: The accessibility, chat and support buttons must not lie on the player, yet must come back
   below it and on focus.
   Run against a built site: npm run build && npm run serve node tests/build3d-page.spec.mjs */
import { chromium } from 'playwright';

const BASE = process.env.TEST_BASE_URL ?? 'http://localhost:3000';
const PAGE = `${BASE}/pl/skladanie-3d/`;
const results = [];
const check = (name, passed, detail = '') => {
  results.push(passed);
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${name}${detail ? ` (${detail})` : ''}`);
};
const status = (page, value) =>
  page.waitForSelector(`.b3d[data-status="${value}"]`, { timeout: 60000 });
const heading = (page) => page.locator('#krok-tytul').innerText();

{
  const browser = await chromium.launch({ args: ['--disable-3d-apis'] });
  const context = await browser.newContext({ serviceWorkers: 'block' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(PAGE);
  await status(page, 'none');

  check('without WebGL the page says so', await page.locator('.b3d-note').isVisible());
  check('and shows a drawing', await page.locator('.b3d-fallback svg').first().isVisible());
  check('no camera controls without a scene', (await page.locator('.b3d-camera').count()) === 0);

  const seen = [await heading(page)];
  const next = page.locator('.b3d-transport button').nth(1);
  while (await next.isEnabled()) {
    await next.focus();
    await page.keyboard.press('Enter');
    seen.push(await heading(page));
  }
  check('the keyboard walks through all steps', new Set(seen).size === 15, `${seen.length} steps`);
  check(
    'the last pad is marked as the current step',
    (await page.locator('.b3d-steps [aria-current="step"]').innerText()) === '15',
  );
  check(
    'the step is announced',
    (await page.locator('.b3d > [role="status"]').innerText()).startsWith('Krok 15 z 15'),
  );
  await page.locator('.b3d-steps ol button').nth(7).click();
  check(
    'the front panel step shows the pin drawing',
    /Górny rząd/.test(
      (await page.locator('.b3d-fallback svg').first().getAttribute('aria-label')) ?? '',
    ),
  );

  const order = [
    ['Procesor', 'Gniazdo na środku płyty'],
    ['Dwa moduły RAM', 'Sloty pamięci 2 i 4'],
    ['Dysk M.2 NVMe', 'Górne gniazdo M.2'],
    ['Pasta termoprzewodząca', 'Pokrywa procesora'],
    ['Chłodzenie procesora', 'Pokrywa procesora'],
    ['Kołki i osłona I/O', 'Otwory w tacy i okno z tyłu'],
    ['Płyta główna', 'Kołki dystansowe na tacy'],
    ['Przewody panelu przedniego', 'Blok pinów w rogu płyty'],
    ['Zasilacz', 'Komora na dole obudowy'],
    ['Dysk SATA 2,5 cala', 'Uchwyt obok płyty'],
    ['Kabel ATX 24-pin', 'Długie gniazdo na prawej krawędzi'],
    ['Kabel CPU (EPS 8-pin)', 'Gniazdo 8-pin w lewym górnym rogu'],
    ['Karta graficzna', 'Górny slot PCIe x16'],
    ['Kabel PCIe do karty', 'Gniazdo na krawędzi karty'],
  ];
  const panel = page.locator('.b3d-panel');
  const press = (name) => panel.getByRole('button', { name, exact: true }).click();
  const answer = page.locator('.b3d-answer');
  await page.getByRole('button', { name: 'Ćwiczenie', exact: true }).click();
  await press('Karta graficzna');
  await press('Górny slot PCIe x16');
  check(
    'practice explains a move made too early',
    /Jeszcze nie teraz/.test(await answer.innerText()) && /płytę/.test(await answer.innerText()),
  );
  await press('Dwa moduły RAM');
  await press('Sloty pamięci 1 i 2');
  check('practice explains a wrong place', /ten sam kanał/.test(await answer.innerText()));
  for (const [part, place] of order) {
    await press(part);
    await press(place);
  }
  check(
    'practice ends with a score that counts first tries',
    /12 z 14/.test(await answer.innerText()),
    await answer.innerText(),
  );
  const record = await page.evaluate(() => localStorage.getItem('zbudujkompa:build3d'));
  check(
    'the score stays in this browser',
    JSON.parse(record ?? '{}').best === 12,
    record ?? 'none',
  );
  await page.reload();
  await status(page, 'none');
  await page.getByRole('button', { name: 'Ćwiczenie', exact: true }).click();
  check('and is there after a reload', /12 z 14/.test(await panel.innerText()));

  await page.goto(`${PAGE}?krok=gpu`);
  await status(page, 'none');
  await page.waitForFunction(
    () => document.querySelector('#krok-tytul')?.textContent === 'Karta graficzna',
  );
  check('an address opens its step', true);

  await page.evaluate(() =>
    localStorage.setItem('zbudujkompa:build', JSON.stringify({ cooler: 'no-such-part' })),
  );
  await page.locator('.b3d-settings summary').click();
  await page.locator('.b3d-settings-body button').click();
  await page.locator('.b3d-settings-body a').waitFor();
  check('a missing build leads to the configurator', true);

  await page.setViewportSize({ width: 320, height: 640 });
  for (const mode of ['Składanie', 'Ćwiczenie', 'Obejrzyj']) {
    await page.getByRole('button', { name: mode, exact: true }).click();
    const wide = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    check(`no sideways scroll at 320 px: ${mode}`, wide <= 0, `${wide}px`);
  }
  check('no script errors', errors.length === 0, errors.join('; '));

  const plain = await browser.newContext({ javaScriptEnabled: false });
  const still = await plain.newPage();
  await still.goto(PAGE);
  check(
    'all steps are in the page without scripts',
    (await still.locator('.procedure > li dl').count()) === 15,
  );
  await browser.close();
}

{
  const browser = await chromium.launch({
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const context = await browser.newContext({
    serviceWorkers: 'block',
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  const outside = [];
  const scripts = [];
  page.on('request', (request) => {
    if (!request.url().startsWith(BASE) && !/^(data|blob):/.test(request.url())) {
      outside.push(request.url());
    }
  });
  page.on('response', async (response) => {
    if (!response.url().endsWith('.js')) return;
    const body = await response.text().catch(() => '');
    if (body.includes('WebGLRenderer')) scripts.push(response.url());
  });

  await page.goto(`${BASE}/pl/`);
  await page.waitForLoadState('networkidle');
  await page.goto(`${BASE}/pl/poradniki/assembly-step-by-step/`);
  await page.waitForLoadState('networkidle');
  check('a phone and a guide do not load three.js', scripts.length === 0, scripts.join(' '));

  await page.goto(PAGE);
  await status(page, 'ready');
  check('the scene starts and its code comes from this site', scripts.length > 0);
  check('nothing is asked of another server', outside.length === 0, outside.join(' '));

  await page.locator('.b3d-transport button').nth(1).click();
  await page.waitForFunction(() => document.querySelector('.b3d-range')?.value === '100');
  check('with reduced motion a part jumps to its place', true);

  const floating = () =>
    page.locator('button[data-floating], .supb__toggle').evaluateAll(
      (buttons) =>
        buttons.filter((button) => {
          const { top, height } = button.getBoundingClientRect();
          return height > 0 && top < window.innerHeight;
        }).length,
    );
  await page.locator('.supb__toggle').waitFor({ state: 'attached' });
  for (const [width, height] of [
    [390, 844],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await page.locator('.b3d-stage').evaluate((stage) => stage.scrollIntoView({ block: 'end' }));
    await page.waitForTimeout(700);
    const over = await floating();
    check(`no floating button over the player at ${width} px`, over === 0, `${over} buttons`);
    await page.locator('button[data-floating]').last().focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await page.waitForTimeout(400);
    check(`focus brings a floating button back at ${width} px`, (await floating()) === 1);
    await page.evaluate(() => document.activeElement.blur());
    await page.locator('footer').evaluate((footer) => footer.scrollIntoView({ block: 'end' }));
    await page.waitForTimeout(700);
    const back = await floating();
    check(`the floating buttons are back below it at ${width} px`, back === 3, `${back} buttons`);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('.b3d-canvas').evaluate((el) => el.scrollIntoView({ block: 'center' }));

  const frames = await page.evaluate(async () => {
    const wait = (ms) => new Promise((done) => setTimeout(done, ms));
    await wait(1500);
    const gl = document.querySelector('.b3d-canvas canvas').getContext('webgl2');
    let count = 0;
    for (const name of ['drawElements', 'drawArrays', 'drawElementsInstanced']) {
      const real = gl[name].bind(gl);
      gl[name] = (...args) => {
        count += 1;
        return real(...args);
      };
    }
    await wait(700);
    return count;
  });
  check('an idle scene draws nothing', frames === 0, `${frames} draw calls`);
  check(
    'a finger may scroll the page from the scene',
    (await page
      .locator('.b3d-canvas canvas')
      .evaluate((canvas) => getComputedStyle(canvas).touchAction)) === 'pan-y',
  );

  const desk = await browser.newContext({
    serviceWorkers: 'block',
    viewport: { width: 1280, height: 800 },
  });
  const wide = await desk.newPage();
  const errors = [];
  wide.on('pageerror', (error) => errors.push(error.message));
  await wide.goto(`${BASE}/pl/`);
  check(
    'the home page shows its picture before the scene',
    await wide
      .locator('.hero-poster')
      .evaluate((img) => img.complete && !img.closest('[data-live]')),
  );
  await wide.waitForSelector('.hero-scene[data-live] canvas', { timeout: 60000 });
  check('on a computer the scene of the home page takes over', true);
  check(
    '3D assembly has its own place in the menu',
    await wide.locator('header a.nav-3d[href$="/skladanie-3d/"]').first().isVisible(),
  );

  await wide.goto(`${BASE}/pl/konfigurator/`);
  check(
    'an empty build asks for a first part',
    await wide.locator('.build-scene-note').isVisible(),
  );
  await wide.getByRole('button', { name: 'Dobierz zestaw', exact: true }).click();
  await wide.waitForSelector('.build-canvas[data-status="ready"]', { timeout: 60000 });
  check('the chosen build stands in 3D in the configurator', true);
  await wide.goto(PAGE);
  await status(wide, 'ready');
  const inside = await wide.evaluate(() => {
    const frame = document.querySelector('.b3d-stage').getBoundingClientRect();
    const rows = ['.b3d-steps', '.b3d-view', '.b3d-transport'].map((row) =>
      document.querySelector(row).getBoundingClientRect(),
    );
    return (
      rows.every((row) => row.top >= frame.top - 1 && row.bottom <= frame.bottom + 1) &&
      rows.every((row, at) => at === 0 || row.top >= rows[at - 1].bottom - 1)
    );
  });
  check('steps, scene and controls stand under each other in one frame', inside);
  await wide.getByRole('button', { name: 'Pełny ekran', exact: true }).click();
  await wide.waitForFunction(() => {
    const player = document.querySelector('.b3d').getBoundingClientRect();
    const canvas = document.querySelector('.b3d-canvas canvas').getBoundingClientRect();
    return player.height >= innerHeight && player.width >= innerWidth - 1 && canvas.width > 800;
  });
  check('full screen gives the player the whole window', true);
  await wide.keyboard.press('Escape');
  await wide.waitForFunction(() => !document.querySelector('.b3d[data-full]'));
  check('Escape brings the page back', true);
  check('no script errors on any of these pages', errors.length === 0, errors.join('; '));
  await browser.close();
}

const passed = results.filter(Boolean).length;
console.log(`\n${passed}/${results.length} checks passed`);
process.exit(passed === results.length ? 0 : 1);

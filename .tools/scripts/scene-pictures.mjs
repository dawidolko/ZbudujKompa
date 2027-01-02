/**
 * Photographs the 3D scene for the pages that show it without loading it: the home page before the scene
 * takes over, phones, and the empty configurator. The pictures come from the same code as the scene, so they
 * have to be taken again after a change of its parts or colours.
 *
 *   npm run scene:pictures
 *
 * No server and no build: the modules of the scene are transpiled on request inside a headless browser.
 * `sharp` and `playwright` are development-only; the pictures are committed.
 * shots: `pc` has the shape and the place of the live scene on the home page, so one can replace the other.
 */
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';
import ts from 'typescript';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const out = join(root, 'public', 'scene');
const origin = 'http://scene.localhost';

const shots = [
  { name: 'pc', width: 1280, height: 1120, explode: 0, widths: [640, 1280] },
  { name: 'apart', width: 1280, height: 960, explode: 1, widths: [1280] },
];

const importMap = JSON.stringify({
  imports: {
    three: '/node_modules/three/build/three.module.js',
    'three/addons/': '/node_modules/three/examples/jsm/',
  },
});

const page$ = `<!doctype html><script type="importmap">${importMap}</script>
<style>
@font-face { font-family: Martian; src: url(/src/fonts/martian-mono-wght.woff2); font-weight: 100 800 }
:root { --font-martian: Martian }
body { margin: 0 } div { position: absolute; inset: 0 } canvas { display: block; width: 100%; height: 100% }
</style><div><canvas></canvas><div></div></div>`;

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
await mkdir(out, { recursive: true });

for (const shot of shots) {
  const page = await browser.newPage({ viewport: { width: shot.width, height: shot.height } });
  page.on('pageerror', (error) => console.error(error.message));
  await page.route(`${origin}/**`, async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/') return route.fulfill({ contentType: 'text/html', body: page$ });
    if (path.startsWith('/node_modules/') || path.endsWith('.woff2')) {
      return route.fulfill({ path: join(root, path) });
    }
    const source = await readFile(join(root, path.endsWith('.ts') ? path : `${path}.ts`), 'utf8');
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    });
    return route.fulfill({ contentType: 'text/javascript', body: outputText });
  });
  await page.goto(`${origin}/`);
  await page.evaluate(async (explode) => {
    await document.fonts.load('600 40px Martian');
    const { Stage } = await import('/src/components/build3d/scene/stage');
    const nothing = () => {};
    const [canvas, overlay] = [document.querySelector('canvas'), document.querySelector('div div')];
    const stage = new Stage(
      canvas,
      overlay,
      {
        formFactor: 'ATX',
        socket: 'AM5',
        cooler: 'air',
        radiatorSize: 240,
        gpuLength: 30,
        gpuSlots: 2.5,
      },
      { onProgress: nothing, onEnd: nothing, onPick: nothing, onPlace: nothing, onLost: nothing },
      () => true,
    );
    const steps =
      'cpu ram m2 paste cooler case motherboard front-panel psu ssd atx24 eps gpu gpu-power check';
    stage.show({
      done: Object.fromEntries(steps.split(' ').map((id) => [id, 1])),
      active: null,
      caseReady: true,
      explode,
      markers: [],
      view: 'show',
      callouts: [],
      stand: { board: true, chassis: true, intro: false },
    });
  }, shot.explode);
  await page.waitForTimeout(4000);
  const picture = await page.screenshot({ omitBackground: true });
  for (const width of shot.widths) {
    const small = sharp(picture).resize(width);
    const file = join(out, `${shot.name}-${width}`);
    await small.clone().webp({ quality: 84 }).toFile(`${file}.webp`);
    await small.clone().avif({ quality: 62 }).toFile(`${file}.avif`);
  }
  await page.close();
  console.log(`wrote ${shot.name}`);
}
await browser.close();

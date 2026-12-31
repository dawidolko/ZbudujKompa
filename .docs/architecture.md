# Architecture notes

ZbudujKompa is a fully static Next.js export (`out/`), served from GitHub Pages
at the subdomain root. Every page lives under a language prefix: `/pl/…` and
`/en/…`. The root `/` is a redirect stop that sends the visitor to `/pl/`.

## Installable app

- **Manifests.** `public/manifest.webmanifest` is Polish (`lang` pl-PL,
  `start_url` `/pl/`) and `public/manifest-en.webmanifest` is English
  (`start_url` `/en/`). Both share `"id": "/"` and `"scope": "/"`, so the two
  languages are one installed app. The locale layout links the manifest of its
  own language through `generateMetadata`; the root redirect page and the 404
  page link the Polish one. Icons: `icon-192.png`, `icon-512.png` (any) and
  `icon-maskable-512.png` (maskable, the mark on the board graphite with the safe
  zone kept clear).
- **Service worker** (`public/sw.js`, hand-written, no plugin). Content-hashed
  build files under `/_next/static/` are served cache-first, because a new
  deploy gives them new names. Everything else on the same origin, HTML pages
  and the price data inside them included, is network-first: a reader online
  always gets the latest deploy and the cached copy is used only when the
  network fails. Offline, an unknown page falls back to the cached start page
  of its language. Cross-origin requests (shops, the optional chat provider)
  are never touched. `/pl/`, `/en/`, `pwa.js` and the floating support button
  are cached at install.
- **Versioning.** `npm run build` ends with
  `node .tools/scripts/stamp-sw.mjs out`, which stamps the commit SHA (a
  timestamp locally) into the cache name and strips the header comments of
  `sw.js` and `pwa.js` from the output. An activated worker deletes the caches
  of older versions. A new worker waits until the reader accepts the update
  notice, then the page reloads once.
- **`public/pwa.js`**, loaded with `defer` on every page, registers the worker,
  shows the update notice (`.pwa-toast`, styled at the end of
  `src/app/globals.css`) and writes the install state to `<html data-pwa>`
  (`prompt` when the browser offers installation, `ios` on iOS). The footer's
  install button is hidden unless that attribute is set.
- The installable app assumes the site sits at the domain root. A project-site
  deploy with `NEXT_PUBLIC_BASE_PATH` would need the paths in `sw.js`,
  `pwa.js` and the manifests changed as well.
- The Content Security Policy (`src/lib/csp.ts`, a meta tag) already allows
  all of this through `default-src 'self'`, `script-src 'self'` and
  `style-src 'self'`.

## Support placements

GitHub Sponsors (monthly or one-time) and Buy Coffee (one-time, BLIK or card),
with the addresses in `src/lib/site.ts` and every string in both dictionaries:

- **Footer** (`src/components/layout/SupportLinks.tsx`): a ruled row with a
  heading, one line and two equal buttons, marked `data-support="sponsors"`
  and `data-support="coffee"`.
- **Header** (`src/components/layout/NavSupport.tsx`): a heart cell before the
  language switch from 768 px up, heart only below 1280 px. It opens a small
  sheet on mouse hover, keyboard focus or a click; Escape, a click elsewhere
  or focus leaving it close it. The mobile menu ends with the same two options
  as full-width buttons.
- **Floating heart button**: the shared `support-button.js` and
  `support-button.css`, copied byte for byte into `public/support/` from the
  master in the dawidolko profile repository (excluded from Prettier and
  ESLint so the copy stays identical). It sits above the accessibility button
  on the left. Up to 1540 px the footer ends with 8rem of padding, so the
  floating support, accessibility and chat buttons never cover its last row.

## 3D assembly page

`/skladanie-3d/` teaches the assembly of a PC. The words and the rules do not
depend on the scene:

- **Rules** (`src/lib/build3d/`). `steps.ts` holds the ordered steps with their
  texts, the step of the guide they follow and the manufacturer's page behind a
  fact the guides do not hold. `practice.ts` judges a move: the right place, and
  what has to be in first. `options.ts` is what the scene can be set to, and
  `from-build.ts` reads it out of a saved configurator build. Only that last file
  needs the parts catalogue, so it is fetched on demand.
- **Scene** (`src/components/build3d/scene/`). `layout.ts` holds the measures in
  centimetres, `board.ts`, `parts.ts` and `chassis.ts` make the shapes, `rig.ts`
  poses all of them for a given progress of every step, `views.ts` says where the
  camera stands, and `stage.ts` owns the canvas. A pose is a pure function of the
  progress, which is why the slider, the automatic play, practice and the exploded
  view share one piece of code.
- **Cost.** `SceneCanvas.tsx` is the only file that imports the stage, and it does
  so dynamically after the page has loaded. The stage renders only after a change,
  stops when the tab is hidden or the canvas has left the screen, and limits the
  pixel ratio to 2, or 1.75 on a touch screen.
- **Touch.** The canvas has `touch-action: pan-y`: one finger sideways turns the
  scene, up and down scrolls the page, two fingers zoom. The wheel zooms only with
  Ctrl.
- **Without WebGL** `SceneCanvas` reports `none` and the page shows the site's
  diagrams, which the server has already rendered. With reduced motion, from the
  system or from the accessibility panel, a part jumps to its place.
- **Floating buttons.** While the player is in view, the accessibility, chat and
  support buttons wait below the screen, so they never cover its controls. They
  come back under the player and when reached with Tab.
- **Texts** are in `src/i18n/build3d/`, apart from the main dictionaries, because
  those are part of every page.

# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

A PC you can put together in 3D.

### Added

- A 3D assembly page in Polish and English (`/skladanie-3d/`): fifteen steps in
  which each part flies to its place, with the slot marked and a text that says
  where it goes, how it is turned, how you know it is in and what usually goes
  wrong. Back, next, restart, jump to a step, automatic play and a slider.
- Practice mode: you pick the part and its place, and a wrong move is explained.
  The best score stays in the browser.
- Free view: turn, zoom, take the PC apart, and open the guide of any part.
- The scene follows the board size, the kind of cooling and the card length of
  the build made in the configurator.
- Links to it from the home page, the menu, the configurator and the matching
  steps of the guides. In the menu it is an entry of its own.
- The home page opens with that computer. On a desktop with a mouse it comes
  apart, goes back together and can be turned; everywhere else it is a picture,
  and nothing extra is downloaded.
- A section about building in 3D on the home page.
- The configurator shows your build in 3D: each part you choose flies to its
  place.
- A 360 mm radiator with three fans in the 3D scene, selectable under the scene
  settings and chosen automatically from a saved or configurator build (a 420 mm
  cooler is shown as 360 mm).
- Intel LGA (1700/1851) and AMD AM4 pin-grid sockets in the 3D scene, selectable
  under the scene settings and chosen automatically from a saved or configurator
  build, with matching CPU shapes, movement and step texts.

### Changed

- A new look: graphite, white and violet instead of green, and one bright colour
  for each part, the same in the scene, in the drawings and in the lists. The
  motherboard in the scene is black, like most boards in shops.
- The 3D page is one player: the steps stand on top of the scene, the controls
  under it, and nothing slides over them while the page scrolls.
- "Full screen" is a labelled button and opens the scene with its words over the
  whole screen. The icon that looked like it only resets the view, so it has
  another sign now.
- The full menu starts at 1280 px, so its entries no longer run into each other;
  below that width they are in the menu button.
- The arrow of every drop-down list keeps its distance from the edge.

### Fixed

- Prices are found for more parts. When the shop search names too few shops, the refresh also reads the product page, which lists every shop with its full title.
- Listings that name several drive sizes, accessories for a case, price comparison sites and offers out of stock no longer count as a price of the part.
- The front panel drawing showed both LEDs in the top row and both buttons below.
  On a real board the power LED and the power button share the top row, and the
  drive LED and reset share the bottom one.
- The airflow drawing put the power supply at the front of the case. It now stands
  at the rear and blows out of the back.
- The ATX board drawing showed the long side as horizontal. It now follows the real
  board: 305 mm along the rear I/O edge (vertical) and 244 mm toward the front, in
  Polish and English.

## [2.1.3] - 2026-12-26

One contact address.

- The contact pages show contact@dawidolko.pl, the same address as on the other sites.

## [2.1.2] - 2026-12-26

New pictures for shared links.

- Shared links have a new picture: the page itself above a band with the logo, the name and the address.

## [2.1.1] - 2026-12-25

Small fixes.

### Fixed

- The update notice fits a phone: the words and the close button on one row,
  "Refresh" over the full width below, so nothing runs out of the box at
  320 px.
- The root page has a real title and a share card.
- The support button hides while the accessibility panel is open, so the two no longer stand on each other.

## [2.1.0] - 2026-12-07

### Added

- Support block in the footer: GitHub Sponsors and Buy Coffee as two equal
  buttons with a short line above, replacing the single Sponsors link.
- Support cell in the header with a small panel (hover, focus or click) and a
  support section at the end of the mobile menu.
- The shared floating support button above the accessibility button.
- Installable app: Polish and English web app manifests with a maskable icon
  (`manifest.webmanifest` replaces `site.webmanifest`), a hand-written service
  worker stamped with the build version, an update notice and a footer install
  button shown only when the browser offers installation.
- `.github/FUNDING.yml` lists GitHub Sponsors and Buy Coffee.
- Complete per-page metadata from one helper: a 50 to 60 character title, a
  140 to 160 character description, a self-referencing canonical, reciprocal
  hreflang with x-default and full Open Graph and Twitter tags on every page.
- The sitemap carries x-default alternates and real `lastmod` dates for
  articles and guides.
- WebApplication structured data on the configurator and both tools.
- The price run log explains why a part got no price band.

### Changed

- JSON-LD escapes `<`, `>`, `&` and U+2028/U+2029, so no value can close its
  script tag.
- Photos and video thumbnails have width and height.

### Fixed

- Shop titles and search terms are normalised before matching (case, Polish
  letters, units and separators), and a feed miss says why results were
  dropped.
- The price refresh keeps every part that refreshed instead of discarding a
  partial run, and stays within the search API's monthly quota.
- The PSU page heading order.

- The header no longer overflows a 320 px screen: below 360 px the logo,
  language links, theme toggle and menu button take slightly less room.
- The home page hero no longer widens the page on a 320 px screen.
- Up to 1540 px the footer keeps room at the bottom for the floating buttons,
  so they never cover its last row.

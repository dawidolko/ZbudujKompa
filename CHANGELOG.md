# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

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

### Fixed

- The header no longer overflows a 320 px screen: below 360 px the logo,
  language links, theme toggle and menu button take slightly less room.
- The home page hero no longer widens the page on a 320 px screen.
- Up to 1540 px the footer keeps room at the bottom for the floating buttons,
  so they never cover its last row.

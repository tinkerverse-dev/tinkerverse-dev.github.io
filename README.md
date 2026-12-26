# tinkerverse-dev.github.io

[![CI](https://github.com/tinkerverse-dev/tinkerverse-dev.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/tinkerverse-dev/tinkerverse-dev.github.io/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Interactive engineering catalog for the [TinkerVerse](https://github.com/tinkerverse-dev) organization, showcasing all 40 standalone repositories across 9 languages and 6 systems domains.

Live site: https://tinkerverse-dev.github.io/

## Features

- Interactive six-layer systems stack map linking hardware and OS kernels through distributed systems, networking, compilers, graphics, and ML.
- Flagship machine switcher featuring the 6 pinned repositories with live CI badges, topic tags, release links, and one-click `git clone` copy.
- Clickable proportional language bars across 9 toolchains plus a two-arena systems comparison.
- Progressive-enhanced 40-repository index with live search (`/`), domain and language filters, sort selector, List/Cards layout toggle, and keyboard-navigable Quick Inspector dialog (`R` for random).
- Zero build step, zero npm dependencies, interactive circuit-bus canvas background with an `FX: On/Off` toggle, and full `prefers-reduced-motion` support.

## Structure

- `index.html`: Pre-rendered semantic markup with embedded JSON catalog snapshot.
- `tokens.css`: Design tokens, spacing scale, typography, and motion variables.
- `base.css`: Base element resets, focus rings, and reduced-motion safeguards.
- `styles.css`: Layout, interactive cabinet, controls, and dialog styles.
- `app.js`: Client-side interactivity using safe DOM APIs (no `innerHTML`).
- `data/repos.json`: Structured metadata for all 40 repositories.
- `assets/logo.svg`: TinkerVerse monogram mark.

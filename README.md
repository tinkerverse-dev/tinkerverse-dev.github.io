# tinkerverse-dev.github.io

[![CI](https://github.com/tinkerverse-dev/tinkerverse-dev.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/tinkerverse-dev/tinkerverse-dev.github.io/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Interactive catalog site for the [TinkerVerse](https://github.com/tinkerverse-dev) organization, indexing all 40 standalone repositories across 9 languages and 6 engineering domains.

Live site: https://tinkerverse-dev.github.io/

## Features

- Progressive-enhanced static HTML/CSS/JS with zero build step and zero external runtime dependencies.
- Pre-rendered repository index so all 40 projects remain readable with JavaScript disabled.
- Instant filtering by engineering domain, language, and search query (`/` shortcut).
- Live GitHub Actions CI status badges for every repository.

## Structure

- `index.html`: Pre-rendered semantic catalog markup.
- `styles.css`: Token-driven responsive stylesheet with reduced-motion support.
- `app.js`: Client-side filtering logic.
- `data/repos.json`: Structured repository catalog metadata.
- `assets/logo.svg`: TinkerVerse geometric monogram mark.

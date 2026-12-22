# vynno-showcase

Engineering case study & AI Lab showcase for **Vynno** — a local-first focus timer built with SvelteKit, Go, PostgreSQL, and AI agents under explicit engineering guardrails.

Deployed on **Vercel** (`@sveltejs/adapter-vercel`).

- Product frontend: [EmilM32/vynno](https://github.com/EmilM32/vynno)
- Companion API: [EmilM32/vynno-api](https://github.com/EmilM32/vynno-api)

## Routes

- `/` — Compare two sample days with 4h 18m of work, browse product screenshots, try a local-only session timer, and inspect example API requests and automated checks
- `/architecture` — First and concurrent session starts, two-repo boundary, local HTTPS runtime, read-only MCP, selected ADRs, and interactive `archify` diagrams
- `/lab` — Write-first workflow, human vs. agent ownership, automated guardrails, and lessons learned
- `/run` — Step-by-step guide to running Vynno locally (HTTPS behind Caddy or dev playground) plus the downloadable `./vynno` wrapper script

The demo starts when the overview mounts. Its timer and log stay in memory and reset on reload. The request examples illustrate the documented 201 and 409 responses without connecting to a running Vynno API.

## Stack

- **SvelteKit** (Svelte 5 runes) + **TypeScript**
- **Tailwind CSS v4** with Vynno's **Dev-Density Dark** semantic tokens (`src/lib/theme/`)
- **`@sveltejs/adapter-vercel`** with ISR (`expiration: 3600`) for live GitHub metadata on `/`

## Development

```sh
npm install
npm run dev
```

## Checks & Build

```sh
npm run check     # svelte-kit sync + svelte-check
npm run build     # production build for Vercel
npx playwright install chromium  # once per environment
npm run test:e2e  # Playwright tests against the production build
```

## Diagrams

Interactive diagrams live in `static/diagrams/*.html` (generated from `diagrams/src/*.json` with `archify`). Thumbnails live in `static/images/diagrams/`.

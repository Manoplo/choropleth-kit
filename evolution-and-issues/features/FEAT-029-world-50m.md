# FEAT-029 · Detailed world (1:50m) as an optional import

- **Type:** Feature
- **Status:** in progress
- **Priority (proposed):** high
- **Origin:** a user at work: the 1:110m world "looks drawn by a small child".

## What

`choropleth-kit/geo/world-50m` exports `world50m` (also as default, for a lazy `import()`), next to `world110m`.
It is built from `world-atlas` by `scripts/build-geo/build-world-50m.mjs`.

Territories with their own ISO 3166-1 code (`GF`, `GP`, `MQ`, `RE`, `YT`, `BQ`, `SJ`, `TK`) are separate regions,
so selecting a country does not highlight them.

## Why

Visual fidelity, chosen by the consumer and paid for only by whoever imports it.

## Acceptance criteria

- Tests for the polygon detaching and for the generated data (`src/geo/world-50m.test.ts`).
- Story `Geography/World 1:50m`.

## Notes

- Islands without a code (Canary Islands, Azores, Madeira, Hawaii, Galápagos) stay with their country.
  Showing or hiding them per country is [FEAT-023](./FEAT-023-overseas-territories.md).
- `region` drops Easter Island, Macquarie and the Prince Edward Islands. The Aleutians are kept.
- Switching detail by zoom level is [FEAT-010](./FEAT-010-zoom-lod.md).
- Pending: check zoom and pan performance on a modest device, and update the website docs once published.

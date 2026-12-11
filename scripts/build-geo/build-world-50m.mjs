// Generates src/geo/world-50m.json from `world-atlas` (Natural Earth 1:50m, public domain).
//
//   node scripts/build-geo/build-world-50m.mjs
//
// Needs Node >= 22.18 (it imports the pure logic straight from `src/geo/world-50m-build.ts`). It is run by
// hand when updating `world-atlas`; the output IS COMMITTED, like world-110m.json.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { geoBounds } from "d3-geo";
import { feature } from "topojson-client";
import { DETACHMENTS, detachTerritories, mergeInto } from "../../src/geo/world-50m-build.ts";

const require = createRequire(import.meta.url);
const iso = require("i18n-iso-countries");
const atlas = JSON.parse(readFileSync("node_modules/world-atlas/countries-50m.json", "utf8"));

// Kosovo has the commonly used code "XK" (not official ISO). The other regions without an id in the source
// (Northern Cyprus, Somaliland, Siachen Glacier, Indian Ocean Territories) stay without one.
const MANUAL_IDS = { Kosovo: "XK" };

const source = atlas.objects.countries.geometries.map((geometry) => {
  const name = geometry.properties.name;
  if (geometry.id === undefined) return { ...geometry, id: MANUAL_IDS[name] };
  const alpha2 = iso.numericToAlpha2(geometry.id);
  if (alpha2 === undefined) throw new Error(`No alpha-2 for ${geometry.id} (${name})`);
  return { ...geometry, id: alpha2 };
});

/** Middle of the bounding box of one polygon. */
const centerOf = (arcs) => {
  const [[west, south], [east, north]] = geoBounds(feature(atlas, { type: "Polygon", arcs }));
  const lon = west <= east ? (west + east) / 2 : ((west + east + 360) / 2) % 360;
  return [lon > 180 ? lon - 360 : lon, (south + north) / 2];
};

// Ashmore and Cartier shares Australia's code: one id, one shape.
const geometries = detachTerritories(
  mergeInto(source, "Ashmore and Cartier Is.", "AU"),
  DETACHMENTS,
  centerOf,
);

const ids = geometries.map((g) => g.id).filter((id) => id !== undefined);
if (new Set(ids).size !== ids.length) throw new Error("Duplicated alpha-2 ids");

writeFileSync(
  "src/geo/world-50m.json",
  JSON.stringify({
    ...atlas,
    // `land` (the other object of world-atlas) is not used and would only add weight.
    objects: { countries: { type: "GeometryCollection", geometries } },
  }),
);

console.log(`world-50m: ${geometries.length} regions, ${ids.length} with id`);

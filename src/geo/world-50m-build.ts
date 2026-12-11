// Pure logic of `scripts/build-geo/build-world-50m.mjs`: it works on the TopoJSON of `world-atlas`, moving
// polygons between geometries without touching the arcs (no decoding, no loss of precision).
//
// No relative imports: the script loads this file straight with Node.

/** [[west, south], [east, north]] in degrees. */
export type Box = readonly [readonly [number, number], readonly [number, number]];

/** The polygons of `from` whose middle falls inside one of `boxes` become the geometry `id`. */
export type Detachment = { from: string; id: string; name: string; boxes: readonly Box[] };

/**
 * The territories that have their own ISO 3166-1 code. In `world-atlas` they are polygons of their
 * country, so hovering or selecting France would also highlight French Guiana.
 *
 * Islands without a code of their own (Canary Islands, Azores, Madeira, Hawaii, Galápagos…) stay with
 * their country.
 */
export const DETACHMENTS: readonly Detachment[] = [
  {
    from: "FR",
    id: "GF",
    name: "French Guiana",
    boxes: [
      [
        [-56, 1],
        [-51, 7],
      ],
    ],
  },
  {
    from: "FR",
    id: "GP",
    name: "Guadeloupe",
    boxes: [
      [
        [-62, 15.7],
        [-61, 16.7],
      ],
    ],
  },
  {
    from: "FR",
    id: "MQ",
    name: "Martinique",
    boxes: [
      [
        [-61.4, 14.3],
        [-60.7, 15],
      ],
    ],
  },
  {
    from: "FR",
    id: "RE",
    name: "Réunion",
    boxes: [
      [
        [55, -22],
        [56, -20.5],
      ],
    ],
  },
  {
    from: "FR",
    id: "YT",
    name: "Mayotte",
    boxes: [
      [
        [44.8, -13.2],
        [45.4, -12.4],
      ],
    ],
  },
  {
    from: "NL",
    id: "BQ",
    name: "Caribbean Netherlands",
    boxes: [
      [
        [-69, 11.8],
        [-62.5, 18],
      ],
    ],
  },
  {
    from: "NO",
    id: "SJ",
    name: "Svalbard and Jan Mayen",
    boxes: [
      [
        [0, 73],
        [40, 82],
      ],
      [
        [-10, 70],
        [-7, 72],
      ],
    ],
  },
  {
    from: "NZ",
    id: "TK",
    name: "Tokelau",
    boxes: [
      [
        [-173, -10],
        [-170, -8],
      ],
    ],
  },
];

export type Geometry = {
  type: string | null;
  id?: string;
  properties?: Record<string, unknown>;
  arcs?: unknown[];
};

const polygonsOf = (geometry: Geometry): unknown[] =>
  geometry.type === "MultiPolygon" ? (geometry.arcs ?? []) : [geometry.arcs];

const multiPolygon = (geometry: Geometry, arcs: unknown[]): Geometry => ({
  ...geometry,
  type: "MultiPolygon",
  arcs,
});

/**
 * Applies `detachments`. `centerOf` gives the middle ([lon, lat]) of one polygon of a geometry. A
 * detachment that finds no polygon, or that would empty its country, throws: the source data changed and
 * the table has to be reviewed.
 */
export const detachTerritories = (
  geometries: readonly Geometry[],
  detachments: readonly Detachment[],
  centerOf: (polygonArcs: unknown) => readonly [number, number],
): Geometry[] => {
  const result = [...geometries];
  for (const { from, id, name, boxes } of detachments) {
    const index = result.findIndex((geometry) => geometry.id === from);
    const country = result[index];
    if (country === undefined) throw new Error(`[choropleth] ${id}: no geometry "${from}"`);

    const kept: unknown[] = [];
    const detached: unknown[] = [];
    for (const polygon of polygonsOf(country)) {
      const [lon, lat] = centerOf(polygon);
      const inside = boxes.some(
        ([[west, south], [east, north]]) =>
          lon >= west && lon <= east && lat >= south && lat <= north,
      );
      (inside ? detached : kept).push(polygon);
    }
    if (detached.length === 0) throw new Error(`[choropleth] ${id}: no polygon found in "${from}"`);
    if (kept.length === 0) throw new Error(`[choropleth] ${id}: "${from}" would be left empty`);

    result[index] = multiPolygon(country, kept);
    result.push(multiPolygon({ type: null, id, properties: { name } }, detached));
  }
  return result;
};

/** Moves the polygons of the geometry named `partName` into the one with id `intoId`. */
export const mergeInto = (
  geometries: readonly Geometry[],
  partName: string,
  intoId: string,
): Geometry[] => {
  const part = geometries.find((geometry) => geometry.properties?.["name"] === partName);
  const target = geometries.find((geometry) => geometry.id === intoId && geometry !== part);
  if (part === undefined || target === undefined) {
    throw new Error(`[choropleth] cannot merge "${partName}" into "${intoId}"`);
  }
  return geometries.flatMap((geometry) => {
    if (geometry === part) return [];
    if (geometry !== target) return [geometry];
    return [multiPolygon(target, [...polygonsOf(target), ...polygonsOf(part)])];
  });
};

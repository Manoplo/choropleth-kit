import type { LonLatBounds } from "../core";

/**
 * Overseas territories that `region` drops, by country: lon/lat boxes `[[west, south], [east, north]]`. A
 * polygon of the country whose middle (of its bounding box) falls inside a box is not drawn (nor framed).
 *
 * It is CURATED, not computed: no distance rule separates Svalbard (overseas) from Peninsular Malaysia
 * (not). It only lists what the bundled worlds draw, and each entry is covered by a test. `world50m`
 * already has most of these territories as separate regions with their own code; what is listed here for
 * it are the remote islands without a code. The Canary Islands, the Azores and Madeira are deliberately
 * kept: they are part of their country's map.
 *
 * Alaska stays on purpose: it is part of the North American mass and a `northAmerica` map without it
 * would be wrong. Showing or hiding territories per country is FEAT-023.
 */
export const OVERSEAS_TERRITORIES: Readonly<Record<string, readonly LonLatBounds[]>> = {
  // Macquarie Island.
  AU: [
    [
      [158, -56],
      [160, -54],
    ],
  ],
  // Easter Island.
  CL: [
    [
      [-111, -28],
      [-108, -26],
    ],
  ],
  // Prince Edward Islands.
  ZA: [
    [
      [36, -48],
      [39, -46],
    ],
  ],
  // French Guiana.
  FR: [
    [
      [-56, 1],
      [-51, 7],
    ],
  ],
  // Svalbard.
  NO: [
    [
      [0, 73],
      [40, 82],
    ],
  ],
  // Hawaii.
  US: [
    [
      [-162, 18],
      [-154, 23],
    ],
  ],
};

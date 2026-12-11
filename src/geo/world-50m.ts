// Its own entry (`choropleth-kit/geo/world-50m`): whoever does not import it does not pay for it.
import type { Topology } from "topojson-specification";
import world from "./world-50m.json";

/**
 * World at 1:50m (Natural Earth, public domain) as TopoJSON: the detailed alternative to `world110m`,
 * with the same shape (`countries` object, **ISO 3166-1 alpha-2 in `id`**, English `properties.name`).
 * About 6 times heavier.
 *
 * Unlike `world110m`, territories with their own ISO code are separate regions: French Guiana is `GF`,
 * not part of `FR` (also `GP`, `MQ`, `RE`, `YT`, `BQ`, `SJ`, `TK`).
 *
 * ⚠️ Disputed borders (Western Sahara, Crimea, Kashmir…) are Natural Earth's.
 */
export const world50m = world as unknown as Topology;

// The default export is what `geography={() => import("choropleth-kit/geo/world-50m")}` reads.
export default world50m;

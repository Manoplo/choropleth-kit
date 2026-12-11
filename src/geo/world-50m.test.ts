import { geoBounds } from "d3-geo";
import { toFeatureCollection } from "../core";
import { isoNumericToAlpha2 } from ".";
import world50mDefault, { world50m } from "./world-50m";
import { detachTerritories, mergeInto, type Geometry } from "./world-50m-build";

const world = toFeatureCollection({ geography: world50m, objectName: "countries" });
const byId = new Map(world.features.map((f) => [f.id, f]));
const ids = world.features.flatMap((f) => (f.id === undefined ? [] : [String(f.id)]));

describe("world50m", () => {
  it("is also the default export (what a lazy import() reads)", () => {
    expect(world50mDefault).toBe(world50m);
  });

  it("unique ISO alpha-2 ids and a name on every region", () => {
    const known = new Set([...Object.values(isoNumericToAlpha2), "XK"]);

    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(known.has(id)).toBe(true);
    expect(world.features.every((f) => typeof f.properties?.["name"] === "string")).toBe(true);
  });

  it("only the regions with no code at all are left without an id", () => {
    const anonymous = world.features
      .filter((f) => f.id === undefined)
      .map((f) => f.properties?.["name"]);

    expect(anonymous.sort()).toEqual([
      "Indian Ocean Ter.",
      "N. Cyprus",
      "Siachen Glacier",
      "Somaliland",
    ]);
  });

  it("territories with their own code are separate regions", () => {
    for (const id of ["GF", "GP", "MQ", "RE", "YT", "BQ", "SJ", "TK"])
      expect(byId.has(id)).toBe(true);
  });

  it.each([
    ["FR", -6, 10, 41, 52],
    ["NL", 3, 8, 50, 54],
    ["NO", 4, 32, 57, 72],
  ])("%s no longer reaches its overseas territories", (id, west, east, south, north) => {
    const [[w, s], [e, n]] = geoBounds(byId.get(id)!);

    expect(w).toBeGreaterThan(west);
    expect(e).toBeLessThan(east);
    expect(s).toBeGreaterThan(south);
    expect(n).toBeLessThan(north);
  });

  it("Spain keeps the Canary Islands", () => {
    const [[west, south]] = geoBounds(byId.get("ES")!);

    expect(west).toBeLessThan(-17);
    expect(south).toBeLessThan(29);
  });
});

describe("detachTerritories", () => {
  const country: Geometry = { type: "MultiPolygon", id: "FR", arcs: ["home", "far"] };
  const centers: Record<string, [number, number]> = { home: [2, 46], far: [-53, 4] };
  const centerOf = (polygon: unknown) => centers[polygon as string]!;
  const guiana = {
    from: "FR",
    id: "GF",
    name: "French Guiana",
    boxes: [
      [
        [-56, 1],
        [-51, 7],
      ],
    ],
  } as const;

  it("moves the polygons inside the box to their own geometry, without mutating the input", () => {
    const [france, detached] = detachTerritories([country], [guiana], centerOf);

    expect(france?.arcs).toEqual(["home"]);
    expect(detached).toEqual({
      type: "MultiPolygon",
      id: "GF",
      properties: { name: "French Guiana" },
      arcs: ["far"],
    });
    expect(country.arcs).toEqual(["home", "far"]);
  });

  it("throws when the source data no longer matches the table", () => {
    expect(() => detachTerritories([], [guiana], centerOf)).toThrow('no geometry "FR"');
    expect(() => detachTerritories([{ ...country, arcs: ["home"] }], [guiana], centerOf)).toThrow(
      "no polygon found",
    );
    expect(() => detachTerritories([{ ...country, arcs: ["far"] }], [guiana], centerOf)).toThrow(
      "left empty",
    );
  });
});

describe("mergeInto", () => {
  const australia: Geometry = { type: "Polygon", id: "AU", arcs: ["mainland"] };
  const ashmore: Geometry = {
    type: "Polygon",
    id: "AU",
    properties: { name: "Ashmore" },
    arcs: ["reef"],
  };

  it("joins the part into the geometry with that id", () => {
    expect(mergeInto([australia, ashmore], "Ashmore", "AU")).toEqual([
      { type: "MultiPolygon", id: "AU", arcs: [["mainland"], ["reef"]] },
    ]);
  });

  it("throws when either side is missing", () => {
    expect(() => mergeInto([australia], "Ashmore", "AU")).toThrow("cannot merge");
  });
});

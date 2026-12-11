// FEAT-029: the detailed world (`choropleth-kit/geo/world-50m`). Compare it with `world110m`, and check that
// selecting a country no longer highlights its overseas territories (click on France). SYNTHETIC data.
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { toFeatureCollection } from "../src/core";
import { world110m } from "../src/geo";
import { world50m } from "../src/geo/world-50m";
import { ChoroplethMap, type RegionProp } from "../src/react";
import { seed } from "./seed";

const features = toFeatureCollection({ geography: world50m, objectName: "countries" }).features;
const data = features.flatMap((f) =>
  f.id === undefined ? [] : [{ id: String(f.id), value: seed(String(f.id)) % 100 }],
);

type Args = {
  detail: "50m" | "110m";
  region?: RegionProp;
  selectedId?: string;
};

const Detail = ({ detail, region, selectedId: initial }: Args) => {
  const [selectedId, setSelectedId] = useState<string | null>(initial ?? null);
  return (
    <ChoroplethMap
      geography={detail === "50m" ? world50m : world110m}
      objectName="countries"
      region={region}
      data={data}
      getId={(row) => row.id}
      getValue={(row) => row.value}
      variant="sequential"
      selectedId={selectedId}
      onItemClick={({ id }) => setSelectedId(id)}
      zoom={{ controls: true }}
      diagnostics={false}
    />
  );
};

const meta: Meta<Args> = {
  title: "Geography/World 1:50m",
  render: (args) => <Detail key={JSON.stringify(args)} {...args} />,
  args: { detail: "50m" },
  argTypes: {
    detail: { control: "inline-radio", options: ["50m", "110m"] },
  },
};
export default meta;
type Story = StoryObj<Args>;

export const World: Story = {};
export const FranceSelected: Story = { args: { selectedId: "FR" } };
export const Europe: Story = { args: { region: "europe" } };
export const EuropeAt110m: Story = { args: { region: "europe", detail: "110m" } };
export const Spain: Story = { args: { region: "ES" } };
export const Africa: Story = { args: { region: "africa" } };
export const SouthAmerica: Story = { args: { region: "southAmerica" } };

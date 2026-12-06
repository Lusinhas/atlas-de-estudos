import type { CatalogPage } from "~/appearance/catalog";
import { layoutCases } from "~/appearance/parity/layout";
import { type MotionCase, motionCases } from "~/appearance/parity/motion/cases";
import { type StateCase, states } from "~/appearance/parity/states";
import { tableOfContents } from "~/appearance/parity/states/reading";
import { viewports } from "~/appearance/visual/cases";
import { type Device, partition, type Run, type Shard } from "./slice";

type Region = CatalogPage | StateCase;

const devices: Device[] = Object.entries(viewports).map(([name, viewport]) => ({
  name,
  viewport,
}));

export function regionRuns(
  cases: Region[],
  restricted: boolean,
  local: boolean,
  shard?: Shard,
) {
  const regular = devices.map<Run<Region>>((device) => ({
    device,
    restriction: restricted,
    cases,
    source: "published",
  }));
  const extra: Run<Region>[] = restricted
    ? []
    : [
        {
          device: { name: "intermediario", viewport: { width: 900, height: 900 } },
          cases: [...layoutCases, tableOfContents],
          source: "extra",
        },
        {
          device: { name: "estreito", viewport: { width: 320, height: 780 } },
          cases: [tableOfContents],
          source: "extra",
        },
      ];
  const loopback = !restricted && local ? localRuns() : [];

  return partition(
    [...regular, ...extra, ...loopback].map((run) => ({
      ...run,
      cases: run.cases.filter((item) => onDevice(item, run.device)),
    })),
    shard,
    regionWeight,
  );
}

export function motionRuns(restricted: boolean, shard?: Shard) {
  const runs = devices.map<Run<MotionCase>>((device) => ({
    device,
    source: "published",
    cases: motionCases.filter(
      (item) =>
        (!restricted || item.restricted) &&
        (device.name !== "mobile" || item.gesture !== "hover"),
    ),
  }));

  return partition(runs, shard, () => 1);
}

function localRuns() {
  return devices.map<Run<Region>>((device) => ({
    device,
    cases: states.filter((item) => item.local),
    source: "local",
  }));
}

function onDevice(item: Region, { name }: Device) {
  return !("only" in item && item.only) || item.only === name;
}

function regionWeight(item: Region) {
  return (
    1 +
    item.regions.length +
    ("steps" in item
      ? item.steps.length + (item.gaps?.length ?? 0) + (item.dividers?.length ?? 0)
      : 0)
  );
}

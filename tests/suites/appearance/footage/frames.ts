import { PNG } from "pngjs";
import type { Exposure, Recording } from "~/appearance/recording";
import { type Difference, difference } from "./delta";

export type Frame = { time: number } & Difference;
export type Unpaired = { time: number; side: string; exposure?: [Exposure, Exposure] };

export function samplePair(left: Recording, right: Recording, expected: number[] = []) {
  const baseline: [PNG, PNG] = [
    PNG.sync.read(left.baseline),
    PNG.sync.read(right.baseline),
  ];
  const map = new PNG({ width: baseline[0].width, height: baseline[0].height });
  const times = [
    ...new Set([...expected, ...left.frames.keys(), ...right.frames.keys()]),
  ].sort((x, y) => x - y);
  const images = new Map<Buffer, PNG>();
  const frames: Frame[] = [];
  const unpaired: Unpaired[] = [];
  let worst: { count: number; time: number } | undefined;

  for (const time of times) {
    const ref = left.frames.get(time);
    const can = right.frames.get(time);
    if (!ref || !can) {
      unpaired.push({ time, side: ref ? "candidata" : can ? "referência" : "ambas" });
      continue;
    }

    const controlled = { from: time, to: time };
    const refTime = left.exposure.get(time) ?? controlled;
    const canTime = right.exposure.get(time) ?? controlled;
    if (!simultaneous(refTime, canTime, time)) {
      unpaired.push({
        time,
        side: "exposições em relógio real",
        exposure: [refTime, canTime],
      });
      continue;
    }

    const surfaces: [PNG, PNG] = [decode(ref, images), decode(can, images)];
    const delta = difference(baseline, surfaces, map, Math.min(255, frames.length + 1));
    frames.push({ time, ...delta });
    if (delta.count && (!worst || delta.count > worst.count)) {
      worst = { count: delta.count, time };
    }
  }

  return { frames, unpaired, worst, map };
}

function simultaneous(ref: Exposure, can: Exposure, time: number) {
  const earliest = Math.min(ref.from, can.from, time);
  const latest = Math.max(ref.to, can.to, time);
  return latest - earliest <= 1000 / 60;
}

function decode(bytes: Buffer, cache: Map<Buffer, PNG>) {
  const existing = cache.get(bytes);
  if (existing) {
    return existing;
  }

  const png = PNG.sync.read(bytes);
  if (cache.size >= 2) {
    cache.clear();
  }

  cache.set(bytes, png);
  return png;
}

import type { MotionTrace, Track } from "~/appearance/movement/values";

type Range = readonly [number, number];
export type Sampled = Track & { bounds: Range[] };

function bounds(times: number[], samples: number[], time: number): Range {
  const next = times.findIndex((at) => at >= time);
  if (next < 0) {
    const last = samples[samples.length - 1];
    return [last, last];
  }

  const current = samples[next];
  if (times[next] === time || next === 0) {
    return [current, current];
  }

  const previous = samples[next - 1];
  return [Math.min(previous, current), Math.max(previous, current)];
}

export function align(trace: MotionTrace, times: number[]): Sampled[] {
  return trace.tracks.map((track) => ({
    ...track,
    bounds: times.map((time) => bounds(track.at ?? trace.times, track.samples, time)),
  }));
}

export function distance(a: Sampled, b: Sampled) {
  return Math.max(
    0,
    ...a.bounds.map(([lower, upper], i) => {
      const [otherLower, otherUpper] = b.bounds[i];
      return Math.max(lower - otherUpper, otherLower - upper);
    }),
  );
}

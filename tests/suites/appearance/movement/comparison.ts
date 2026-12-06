import type { MotionTrace, Track } from "./values";
import { tolerance } from "./values";

export function compareMotion(before: MotionTrace, after: MotionTrace): string[] {
  if (Boolean(before.departure) !== Boolean(after.departure)) {
    return comparePhase(continuous(before), continuous(after));
  }

  const issues = comparePhase(before, after);
  if (before.departure && after.departure) {
    const departure = comparePhase(before.departure, after.departure);
    issues.push(...departure.map((issue) => `antes da resposta: ${issue}`));
  }

  return issues;
}

function continuous(trace: MotionTrace): MotionTrace {
  const departure = trace.departure;
  if (!departure) {
    return trace;
  }

  const boundary = departure.times[departure.times.length - 1];
  const shifted = (times: number[]) => times.map((time) => time + boundary);
  const times = [...new Set([...departure.times, ...shifted(trace.times)])];
  const outgoing = departure.tracks.map((track) => ({
    ...track,
    at: track.at ?? departure.times,
  }));
  const incoming = trace.tracks.map((track) => ({
    ...track,
    at: shifted(track.at ?? trace.times),
  }));

  return { times, tracks: [...outgoing, ...incoming] };
}

function comparePhase(before: MotionTrace, after: MotionTrace) {
  const grid = [...new Set([...before.times, ...after.times])].sort((a, b) => a - b);
  const reference = distinct(resample(before, grid));
  const candidate = distinct(resample(after, grid));
  const unmatched = new Set(candidate);
  const issues: string[] = [];

  for (const track of reference) {
    const similar = [...unmatched]
      .filter((other) => other.property === track.property)
      .sort((a, b) => distance(track, a) - distance(track, b));
    const match = similar.find((other) => equivalent(track, other));
    if (match) {
      unmatched.delete(match);
    } else if (similar.length) {
      const closest = similar[0];
      unmatched.delete(closest);
      issues.push(`${label(track)} mudou para ${label(closest)}`);
    } else {
      issues.push(`movimento ausente na candidata: ${label(track)}`);
    }
  }

  for (const track of unmatched) {
    issues.push(`movimento adicional na candidata: ${label(track)}`);
  }

  return issues;
}

function resample(trace: MotionTrace, grid: number[]) {
  return trace.tracks.map((track) => {
    const times = track.at ?? trace.times;
    const samples = grid.map((time) => {
      const next = times.findIndex((at) => at >= time);
      if (next < 0) {
        return track.samples[track.samples.length - 1];
      }

      if (times[next] === time || next === 0) {
        return track.samples[next];
      }

      const fraction = (time - times[next - 1]) / (times[next] - times[next - 1]);
      return (
        track.samples[next - 1] +
        fraction * (track.samples[next] - track.samples[next - 1])
      );
    });

    return { ...track, samples };
  });
}

function related(a: Track, b: Track) {
  return (
    a.scope && b.scope && (a.scope.startsWith(b.scope) || b.scope.startsWith(a.scope))
  );
}

function distinct(tracks: Track[]) {
  return tracks.filter(
    (track, i) =>
      !tracks
        .slice(0, i)
        .some(
          (prior) =>
            prior.property === track.property &&
            related(prior, track) &&
            equivalent(prior, track),
        ),
  );
}

function equivalent(a: Track, b: Track) {
  const timing =
    a.duration === undefined ||
    b.duration === undefined ||
    Math.abs(a.duration - b.duration) <= 3;
  return timing && distance(a, b) <= tolerance(a.property);
}

function distance(a: Track, b: Track) {
  return Math.max(...a.samples.map((value, i) => Math.abs(value - b.samples[i])));
}

function label(track: Track) {
  const duration = track.duration === undefined ? "rAF" : `${track.duration}ms`;
  return `${track.target} / ${track.property} (${duration}, ${track.samples.join(", ")})`;
}

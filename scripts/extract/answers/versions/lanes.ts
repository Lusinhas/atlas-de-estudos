import type { Line } from "../../model";
import { labels } from "./labels";

export interface Lane {
  x: number;
  ids: string[];
}

export function lanes(lines: Line[]): Lane[] {
  return lines
    .flatMap((line) => {
      const ids = labels(line.text);

      return ids.length ? [{ x: (line.box[0] + line.box[2]) / 2, ids }] : [];
    })
    .sort((a, b) => a.x - b.x);
}

export function group(lanes: Lane[], x: number): string[] {
  let nearest: Lane | undefined;

  for (const lane of lanes) {
    if (!nearest || Math.abs(lane.x - x) < Math.abs(nearest.x - x)) {
      nearest = lane;
    }
  }

  return nearest?.ids ?? [];
}

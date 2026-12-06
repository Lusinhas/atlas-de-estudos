import type { PNG } from "pngjs";
import type { Paint } from "./surface";

type Mark = Paint[number];

export function comparePaint(left: Paint, right: Paint, first: PNG, second: PNG) {
  if (first.data.equals(second.data)) {
    return [];
  }

  const byKey = new Map<string, Mark[]>();
  for (const mark of right) {
    const group = byKey.get(mark.key) ?? [];
    group.push(mark);
    byKey.set(mark.key, group);
  }

  const issues = new Set<string>();

  for (const a of left) {
    const candidates = byKey.get(a.key);
    const match = candidates
      ?.slice()
      .sort((b, c) => distance(a, b) - distance(a, c))
      .find((b) => compatible(a, b));
    if (!match || !candidates) {
      continue;
    }

    candidates.splice(candidates.indexOf(match), 1);

    for (const name of new Set([
      ...Object.keys(a.colors),
      ...Object.keys(match.colors),
    ])) {
      const before = color(a, name);
      const after = color(match, name);
      if (
        before !== after &&
        changes(first, second, a, match, /shadow|outline|::/.test(name + a.key))
      ) {
        issues.add(
          `cor de ${a.key}, ${name}: ${before || "sem pintura"} → ${after || "sem pintura"}`,
        );
      }
    }
  }

  return [...issues];
}

function color(mark: Mark, name: string) {
  return mark.colors[name] || (name === "background-color" ? mark.backdrop : undefined);
}

function distance(a: Mark, b: Mark) {
  return a.area.reduce(
    (total, value, index) => total + Math.abs(value - b.area[index]),
    0,
  );
}

function compatible(a: Mark, b: Mark) {
  const [x, y, width, height] = a.area;
  const [xx, yy, ww, hh] = b.area;
  const overlap =
    Math.max(0, Math.min(x + width, xx + ww) - Math.max(x, xx)) *
    Math.max(0, Math.min(y + height, yy + hh) - Math.max(y, yy));

  return distance(a, b) <= 4 || overlap >= 0.5 * Math.max(1, width * height, ww * hh);
}

function changes(first: PNG, second: PNG, a: Mark, b: Mark, overflow: boolean) {
  const padding = overflow ? 14 : 0;
  const [x, y, width, height] = a.area;
  const [xx, yy, ww, hh] = b.area;
  const right = Math.min(
    first.width,
    second.width,
    Math.ceil(Math.min(x + width, xx + ww) + padding),
  );
  const bottom = Math.min(
    first.height,
    second.height,
    Math.ceil(Math.min(y + height, yy + hh) + padding),
  );
  const left = Math.max(0, Math.floor(Math.max(x, xx) - padding));
  const top = Math.max(0, Math.floor(Math.max(y, yy) - padding));

  for (let row = top; row < bottom; row++) {
    const start = (row * first.width + left) * 4;
    const other = (row * second.width + left) * 4;
    const bytes = 4 * Math.max(0, right - left);
    if (
      !first.data
        .subarray(start, start + bytes)
        .equals(second.data.subarray(other, other + bytes))
    ) {
      return true;
    }
  }

  return false;
}

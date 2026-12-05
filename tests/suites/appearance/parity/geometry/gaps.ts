import type { PNG } from "pngjs";
import type { Observation } from "./anchors";

type Box = Observation["anchors"][number];
type Gap = { from: string; to: string; vertical: boolean };

function adjacent({ anchors }: Observation) {
  const entries = new Map(anchors.map((anchor) => [anchor.key, anchor]));
  const pairs: Gap[] = [];

  for (const b of anchors) {
    const a = b.previous ? entries.get(b.previous) : undefined;
    if (!a) {
      continue;
    }

    if (
      Math.min(a.right, b.right) > Math.max(a.left, b.left) &&
      b.top >= a.bottom - 0.5
    ) {
      pairs.push({ from: a.key, to: b.key, vertical: true });
    } else if (
      Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top) &&
      b.left >= a.right - 0.5
    ) {
      pairs.push({ from: a.key, to: b.key, vertical: false });
    }
  }

  return pairs;
}

export function compareGaps(
  reference: Observation,
  candidate: Observation,
  first: PNG,
  second: PNG,
) {
  const left = new Map(reference.anchors.map((anchor) => [anchor.key, anchor]));
  const right = new Map(candidate.anchors.map((anchor) => [anchor.key, anchor]));
  const pairs = new Map(
    [...adjacent(reference), ...adjacent(candidate)].map((pair) => [
      JSON.stringify(pair),
      pair,
    ]),
  );
  const issues: string[] = [];
  let paired = 0;

  for (const { from, to, vertical } of pairs.values()) {
    const a = left.get(from);
    const b = left.get(to);
    const c = right.get(from);
    const d = right.get(to);
    if (!a || !b || !c || !d) {
      continue;
    }

    paired++;
    const previous = vertical ? b.top - a.bottom : b.left - a.right;
    const next = vertical ? d.top - c.bottom : d.left - c.right;
    if (Math.abs(previous - next) > 0.5) {
      issues.push(
        `espaço ${from} → ${to}: ${previous.toFixed(2)} → ${next.toFixed(2)} px`,
      );
    }

    const aPaint = stripe(first, a, b, vertical);
    const bPaint = stripe(second, c, d, vertical);
    if (aPaint && bPaint && aPaint !== bPaint) {
      issues.push(`faixa divisória diferente entre ${from} e ${to}`);
    }
  }

  return { issues, paired };
}

function stripe(image: PNG, a: Box, b: Box, vertical: boolean) {
  const axis = vertical ? image.height : image.width;
  const cross = vertical ? image.width : image.height;
  const start = Math.round(vertical ? a.bottom : a.right) - 1;
  const end = Math.round(vertical ? b.top : b.left) + 1;
  const midpoint = vertical
    ? (Math.max(a.left, b.left) + Math.min(a.right, b.right)) / 2
    : (Math.max(a.top, b.top) + Math.min(a.bottom, b.bottom)) / 2;
  const middle = Math.round(midpoint);
  if (start < 0 || end <= start || end > axis || middle < 16 || middle + 16 >= cross) {
    return;
  }

  const strip = [];
  for (let i = start; i < end; i++) {
    for (let j = middle - 16; j < middle + 16; j++) {
      const offset = (vertical ? i * image.width + j : j * image.width + i) * 4;
      strip.push(image.data.readUInt32BE(offset));
    }
  }

  return strip.join(",");
}

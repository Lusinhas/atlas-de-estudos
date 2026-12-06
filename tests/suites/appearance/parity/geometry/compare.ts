import pixelmatch from "pixelmatch";
import type { PNG } from "pngjs";
import { cropPixels } from "~/appearance/capture/frame";
import type { Observation } from "./anchors";

export function compareAnchors(reference: Observation, candidate: Observation) {
  const issues: string[] = [];
  const left = new Map(reference.anchors.map((anchor) => [anchor.key, anchor]));
  const right = new Map(candidate.anchors.map((anchor) => [anchor.key, anchor]));

  for (const [key, first] of left) {
    const second = right.get(key);
    if (!second) {
      issues.push(`componente ausente na candidata: ${key}`);
      continue;
    }

    for (const axis of ["width", "height"] as const) {
      if (Math.abs(first[axis] - second[axis]) > 0.5) {
        issues.push(
          `${axis === "width" ? "largura" : "altura"} de ${key}: ${first[axis].toFixed(2)} → ${second[axis].toFixed(2)} px`,
        );
      }
    }

    if (first.focus !== second.focus) {
      issues.push(`foco diferente em ${key}`);
    }

    if (
      (first.options || second.options) &&
      JSON.stringify(first.options) !== JSON.stringify(second.options)
    ) {
      issues.push(`opções diferentes em ${key}`);
    }
  }

  for (const key of right.keys()) {
    if (!left.has(key)) {
      issues.push(`componente novo na candidata: ${key}`);
    }
  }

  return issues;
}

export function compareControls(
  reference: Observation,
  candidate: Observation,
  first: PNG,
  second: PNG,
) {
  const right = new Map(
    candidate.anchors
      .filter((anchor) => anchor.control)
      .map((anchor) => [anchor.key, anchor]),
  );
  const issues: string[] = [];

  for (const a of reference.anchors.filter((anchor) => anchor.control)) {
    const b = right.get(a.key);
    if (!b) {
      continue;
    }

    const width = Math.round(a.width);
    const height = Math.round(a.height);
    if (width !== Math.round(b.width) || height !== Math.round(b.height)) {
      continue;
    }

    const before = cropPixels(
      first,
      Math.round(a.left),
      Math.round(a.top),
      width,
      height,
    );
    const after = cropPixels(
      second,
      Math.round(b.left),
      Math.round(b.top),
      width,
      height,
    );
    if (before && after) {
      const ratio =
        pixelmatch(before, after, null, width, height, { threshold: 0.06 }) /
        (width * height);

      if (ratio > 0.01) {
        issues.push(
          `aparência de ${a.key}: ${(100 * ratio).toFixed(2)}% dos pixels diferentes`,
        );
      }
    }
  }

  return issues;
}

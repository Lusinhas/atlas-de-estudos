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
  }

  for (const key of right.keys()) {
    if (!left.has(key)) {
      issues.push(`componente novo na candidata: ${key}`);
    }
  }

  return issues;
}

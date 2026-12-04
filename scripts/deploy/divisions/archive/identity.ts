import { isDeepStrictEqual } from "node:util";
import type { Row } from "../../content/schema";
import type { Division, Part } from "../catalog";

export function acceptedParent(entry: Division, parent: Row) {
  return [...entry.before, entry.parts[0]].some(
    (prior) =>
      prior.title === parent.title &&
      (prior.subtitle === undefined || prior.subtitle === parent.subtitle) &&
      (prior.kind === undefined || prior.kind === parent.kind) &&
      isDeepStrictEqual(prior.content, parent.content),
  );
}

export function existingChild(lessons: Row[], parent: Row, child: Part) {
  const found = lessons.find(
    (row) =>
      row.id === child.id ||
      row.source_key === child.sourceKey ||
      row.slug === child.slug,
  );

  if (
    found &&
    (found.id !== child.id ||
      found.source_key !== child.sourceKey ||
      found.slug !== child.slug ||
      found.module_id !== parent.module_id)
  ) {
    throw new Error("Identidade incompatível na divisão: " + child.sourceKey);
  }

  return found;
}

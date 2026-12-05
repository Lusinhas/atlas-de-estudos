import { type ArchivePart, archivePart } from "./part";
import {
  type ArchivePartSection,
  type ArchiveTotals,
  archiveSections,
} from "./sections";
import { integer, invalidPlan, record } from "./values";

export interface ArchivePlan {
  version: 1;
  revision: string;
  totals: ArchiveTotals;
  parts: ArchivePart[];
}

export function archivePlan(
  input: unknown,
  sections: readonly ArchivePartSection[] = archiveSections,
): ArchivePlan {
  if (
    !record(input) ||
    input.version !== 1 ||
    typeof input.revision !== "string" ||
    !input.revision.trim() ||
    !record(input.totals) ||
    !Array.isArray(input.parts)
  ) {
    return invalidPlan();
  }

  const totals = readTotals(input.totals, sections);
  const parts = input.parts.map(archivePart);

  verifyParts(parts, totals);

  return { version: 1, revision: input.revision, totals, parts };
}

function readTotals(
  input: Record<string, unknown>,
  sections: readonly ArchivePartSection[],
) {
  const expected = new Set(sections);
  const totals: ArchiveTotals = {};

  if (Object.keys(input).length !== expected.size) {
    return invalidPlan();
  }

  for (const section of expected) {
    const count = input[section];

    if (!integer(count)) {
      return invalidPlan();
    }

    totals[section] = count;
  }

  return totals;
}

function verifyParts(parts: ArchivePart[], totals: ArchiveTotals) {
  const remaining = { ...totals };
  const urls = new Set<string>();

  for (const [index, part] of parts.entries()) {
    const count = remaining[part.section];

    if (
      part.number !== index + 1 ||
      count === undefined ||
      count < part.count ||
      urls.has(part.url)
    ) {
      invalidPlan();
    }

    remaining[part.section] = count - part.count;
    urls.add(part.url);
  }

  if (Object.values(remaining).some((count) => count !== 0)) {
    invalidPlan();
  }
}

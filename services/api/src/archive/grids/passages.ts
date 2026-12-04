import type { Range } from "./catalog";
import { fingerprint } from "./signature";

export async function fixPassages(statement: unknown, ranges: Range[]) {
  if (!Array.isArray(statement) || !ranges.length) {
    return statement;
  }

  const fixed = [...statement];

  for (const range of ranges.toSorted((a, b) => b.start - a.start)) {
    const blocks = statement.slice(range.start, range.start + range.count);

    if (blocks.length === range.count && (await fingerprint(blocks)) === range.digest) {
      fixed.splice(range.start, range.count, ...range.replacement);
    }
  }

  return fixed;
}

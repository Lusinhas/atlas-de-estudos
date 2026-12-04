import type { Part, References } from "../structure";

export function referencesLast(parts: Part[]) {
  const groups = parts.filter((part) => part.kind === "references");
  const [first] = groups;

  if (!first) {
    return parts;
  }

  const sources: References = {
    ...first,
    aliases: [
      ...(first.aliases ?? []),
      ...groups.slice(1).flatMap((group) => [group.id, ...(group.aliases ?? [])]),
    ],
    sources: groups.flatMap((group) => group.sources),
  };

  return [...parts.filter((part) => part.kind === "chapter"), sources];
}

import type { Entry } from "../result";
import { identifiers, plain } from "./labels";

export function select(
  entries: Entry[],
  version: string | undefined,
  issues: Set<string>,
  withCommon: boolean,
) {
  const groups = new Map(
    entries
      .filter((e) => e.group.length)
      .map((e) => [[...e.group].sort().join("/"), e.group]),
  );

  if (!version?.trim()) {
    if (groups.size > 1) {
      issues.add(`Escolha uma versão do gabarito: ${[...groups.keys()].join(", ")}.`);

      return entries.filter((e) => withCommon && !e.group.length);
    }

    return entries;
  }

  const wanted = identifiers(version);

  if (!wanted.length) {
    wanted.push(plain(version));
  }

  const matching = [...groups.values()].filter(
    (ids) => wanted.length > 0 && contains(ids, wanted),
  );

  if (matching.length !== 1) {
    issues.add(`Versão não identificada de modo único: ${plain(version)}.`);

    return [];
  }

  return entries.filter(
    (e) => (withCommon && !e.group.length) || contains(e.group, wanted),
  );
}

function contains(ids: string[], wanted: string[]): boolean {
  return (
    wanted.every((id) => ids.includes(id)) ||
    (ids.length > 1 && wanted.length === 1 && ids.join("") === wanted[0])
  );
}

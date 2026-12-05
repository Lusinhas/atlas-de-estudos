import { type Entry, entryTitle, isReview } from "./entries";

export function select(entries: readonly Entry[], group: string, filter: string) {
  const term = filter.trim().toLocaleLowerCase("pt-BR");
  const matches = entries.filter((entry) => {
    const included =
      group === "review"
        ? isReview(entry)
        : group === "all" || entry.collection === group;

    return included && entryTitle(entry).toLocaleLowerCase("pt-BR").includes(term);
  });

  return matches.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

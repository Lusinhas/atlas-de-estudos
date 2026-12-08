import type { Fields } from "~/features/sync/database";

export function conflict(
  text: string,
  base: string | undefined,
  current: (value: Fields) => string,
  copy: (value: Fields) => Fields,
) {
  if (base === undefined) {
    return undefined;
  }

  return (prior: Fields) => {
    const stored = current(prior);

    return stored !== base && stored !== text && stored.trim() ? copy(prior) : null;
  };
}

export function noteText(value: Fields) {
  return String(value.body ?? value.text ?? "");
}

export function draftText(value: Fields) {
  return String(value.text ?? value.body ?? value.writing ?? "");
}

export function copyTitle(title: unknown) {
  return `${String(title || "Rascunho")} (outro aparelho)`;
}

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

export function isCopy(recordId: string) {
  return /-copia-[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/u.test(recordId);
}

export function copyPrefix(recordId: string) {
  return `${recordId.slice(0, 100)}-copia-`;
}

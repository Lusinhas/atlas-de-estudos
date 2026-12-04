import type { InstitutionRefDto } from "../../contracts/catalog";

export function questionCaption(
  value: string | null | undefined,
  institution: InstitutionRefDto,
  year: number,
): string | null {
  if (!value) {
    return value ?? null;
  }

  const separator = value.lastIndexOf("·");
  const tail = value.slice(separator + 1).trim();
  const edition = /^(.+?)\s+(\d{4})$/u.exec(tail);

  if (Number(edition?.[2]) !== year || !edition?.[1]) {
    return value;
  }

  const name = normalized(edition[1]);
  const same = institutionNames(institution).some(
    (alias) => normalized(alias) === name,
  );

  return same ? value.slice(0, Math.max(separator, 0)).trimEnd() || null : value;
}

export function institutionNames(institution: InstitutionRefDto) {
  const names = [institution.name, institution.shortName, institution.slug];

  if (institution.slug === "unicamp") {
    names.push("Comvest");
  }

  return names;
}

function normalized(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .replace(/[\s-]+/gu, " ")
    .trim()
    .toLowerCase();
}

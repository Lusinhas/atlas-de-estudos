const personal =
  /\b(?:tradução|revisão|organização|adaptação)(?::\s*| de )([^:;,.()[\]]+)$/iu;
const institution = /\b(?:Instituto|Fundação|Universidade|Secretaria|Departamento)$/u;
const photograph = /\bFoto:\s*([\p{Lu}][\p{Lu} &'-]*)$/u;
const properWord = /^\p{Lu}[\p{L}\p{M}'’-]*$/u;
const connector = /^(?:d[aeo]s?|e)$/u;
const acronym = / \([\p{Lu}\d-]+\)$/u;

export function continuesCredit(reference: string, tail: string): boolean {
  if (!tail.endsWith(".")) {
    return false;
  }

  const name = tail.slice(0, -1);
  const split = /^(?:d[aeo]s?) (.+)$/u.exec(name);

  if (split && isName(split[1]?.replace(acronym, ""))) {
    const author = personal.exec(reference)?.[1];

    return isName(author) || institution.test(reference);
  }

  const agency = /^([\p{Lu}][\p{Lu} &'-]*)\/\s*(.+)$/u.exec(name);

  return photograph.test(reference) && isName(agency?.[2]);
}

function isName(name?: string): boolean {
  if (!name) {
    return false;
  }

  const words = name.split(" ");
  const first = words[0] ?? "";
  const last = words.at(-1) ?? "";

  return (
    words.length <= 8 &&
    properWord.test(first) &&
    properWord.test(last) &&
    words.every((word) => properWord.test(word) || connector.test(word))
  );
}

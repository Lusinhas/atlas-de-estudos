export function plain(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").trim().toUpperCase();
}

const prefix = /^(?:PROVAS?|CADERNOS?|VERS(?:AO|OES)|TIPOS?|MODELOS?)\s*[:–-]?\s+/u;
const code = /^(?:[A-Z]{1,2}\d{0,3}|\d{1,3}[A-Z]?|[IVX]{1,5})$/u;
const color = /^(?:AZUL|AMAREL[AO]|BRANC[AO]|VERMELH[AO]|ROSA|CINZA|VERDE|PRET[AO])$/u;
const language = /^(?:INGLES|ESPANHOL|FRANCES|ALEMAO|ITALIANO|JAPONES|POLONES)$/u;

export function labels(text: string): string[] {
  const spaced = text.replace(/\b([A-Z])\s*e\s*(?=[A-Z]\b)/gu, "$1 e ");
  const label = plain(spaced).replace(/^GABARITO\s+(?:D[OA]S?\s+)?/u, "");

  if (!prefix.test(label)) {
    return [];
  }

  return identifiers(label.replace(prefix, ""));
}

export function foreign(text: string): string[] {
  const word = plain(text).replace(/^LINGUA(?: ESTRANGEIRA)?\s*[:–-]?\s+/u, "");

  return language.test(word) ? [word] : [];
}

export function identifiers(text: string): string[] {
  const parts = plain(text)
    .replace(prefix, "")
    .split(/\s*(?:\/|,|\+|\s+E\s+)\s*/u);

  return parts.every((s) => code.test(s) || color.test(s) || language.test(s))
    ? [...new Set(parts)]
    : [];
}

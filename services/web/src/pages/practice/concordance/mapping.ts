export type BookletMap = {
  source: string;
  institution?: string;
  board?: string;
  printedSources?: Record<string, string>;
  canonical: string;
  versions: Record<string, number[]>;
  questions: string[];
};

export function findQuestion(map: BookletMap, version: string, printed: number) {
  if (!Number.isInteger(printed) || printed < 1 || printed > map.questions.length) {
    return;
  }

  const number =
    version === map.canonical ? printed : map.versions[version]?.[printed - 1];
  const id = number && map.questions[number - 1];

  return id ? { id, number } : undefined;
}

export function bookletReference(map: BookletMap, version: string) {
  if (map.board) {
    const url = map.printedSources?.[version];

    return url
      ? { href: url, label: `Consultar caderno da ${map.board}` }
      : { href: map.source, label: `Arquivo da ${map.board}` };
  }

  return { href: map.source, label: "Tabela oficial da Fuvest" };
}

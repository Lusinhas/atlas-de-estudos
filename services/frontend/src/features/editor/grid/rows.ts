import type { FieldName } from "~/features/editor/fields/schema";

export type Line = readonly FieldName[];
export type Group = readonly [title: string, lines: readonly Line[]];

const identity = "Identificação";
const small = new Set<FieldName>(["number", "year", "position"]);
const layouts: Record<string, readonly Group[]> = {
  questions: [
    [
      identity,
      [
        ["examId", "number"],
        ["code", "kind"],
      ],
    ],
    ["Texto da questão", [["statement"], ["context"]]],
    ["Respostas", [["choices"]]],
  ],
  lessons: [
    [identity, [["moduleId", "slug"], ["title"], ["subtitle"]]],
    ["Texto da aula", [["content"]]],
    ["Pergunta rápida", [["check"]]],
  ],
  essays: [
    [identity, [["title"], ["institutionId"], ["slug", "year"]]],
    ["Proposta", [["theme"], ["context"], ["sourceUrl"]]],
  ],
  exams: [[identity, [["institutionId", "year"], ["title"], ["phase", "booklet"]]]],
  institutions: [[identity, [["name"], ["shortName", "slug"]]]],
  assets: [[identity, [["alt"], ["caption"], ["credit"]]]],
  areas: [
    [identity, [["name"], ["slug", "position"], ["description"]]],
    ["Ícone", [["icon"]]],
  ],
  courses: [
    [identity, [["title"], ["area"], ["slug", "position"], ["description"]]],
    ["Ícone", [["icon"]]],
  ],
  modules: [
    [identity, [["courseId"], ["title"], ["slug", "position"], ["description"]]],
  ],
};

export function layoutOf(resource: string, visible: readonly FieldName[]) {
  const groups = layouts[resource] ?? [[identity, visible.map((key) => [key])]];

  return groups.map(([title, lines]): Group => {
    const shown = lines.map((line) => line.filter((key) => visible.includes(key)));

    return [title, shown.filter((line) => line.length > 0)];
  });
}

export function spanOf(line: Line, key: FieldName) {
  if (line.length === 1) {
    return "wide";
  }

  if (line.length > 2) {
    return "span-2";
  }

  if (!line.some((item) => small.has(item))) {
    return undefined;
  }

  return small.has(key) ? "span-2" : "span-4";
}

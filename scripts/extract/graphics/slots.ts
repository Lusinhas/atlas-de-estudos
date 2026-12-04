import type { Box, Extracted, Line } from "../model";

export interface Section {
  name: string;
  lines: Line[];
}

export interface Slot {
  key: string;
  lines: Line[];
  page: number;
  box: Box;
}

export function sections(item: Extracted): Section[] {
  return [
    { name: "context", lines: item.context },
    { name: "statement", lines: item.statement },
    ...item.choices.map(({ letter, lines }) => ({ name: `choice-${letter}`, lines })),
    ...item.parts.map(({ label, lines }) => ({ name: `part-${label}`, lines })),
  ];
}

export function boxes(key: string, lines: Line[]) {
  const groups = new Map<string, Line[]>();

  for (const line of lines) {
    const id = `${line.page}/${line.column}`;
    const group = groups.get(id) ?? [];
    group.push(line);
    groups.set(id, group);
  }

  return [...groups.values()].map(
    (group): Slot => ({
      key,
      page: group[0]?.page ?? 0,
      lines: group,
      box: [
        Math.min(...group.map((l) => l.box[0])),
        Math.min(...group.map((l) => l.box[1])),
        Math.max(...group.map((l) => l.box[2])),
        Math.max(...group.map((l) => l.box[3])),
      ],
    }),
  );
}

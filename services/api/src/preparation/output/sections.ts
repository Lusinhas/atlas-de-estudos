import type { Section, Theory } from "../archive";

export function completeSections(
  base: Section[] | undefined,
  theory: Theory | undefined,
  body: ReadonlySet<string>,
) {
  if (!base || !theory) {
    return base;
  }

  const known = new Set([...body, ...base.map((section) => section.text)]);
  const detailed =
    theory.prose ??
    theory.sections.map(([heading, text]) => ({ heading, paragraphs: [text] }));
  const sections: Section[] = [];

  for (const { heading, paragraphs } of detailed) {
    const remaining = missingParagraphs(paragraphs, known);

    if (remaining.length) {
      sections.push({ title: heading, text: remaining.join("\n\n") });
    }
  }

  return [...sections, ...base];
}

function missingParagraphs(paragraphs: string[], known: Set<string>) {
  const remaining: string[] = [];

  for (const paragraph of paragraphs) {
    if (!known.has(paragraph)) {
      remaining.push(paragraph);
      known.add(paragraph);
    }
  }

  return remaining;
}

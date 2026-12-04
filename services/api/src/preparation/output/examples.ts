import type { Family, Subject } from "../archive";
import type { SourceQuestion } from "../source";

export function examples(families: Family[], bank: Map<string, SourceQuestion>) {
  return families.flatMap((family) => {
    const source = bank.get(family.sourceId);

    if (!source) {
      throw new Error(`Questão de origem ausente: ${family.sourceId}`);
    }

    return family.variants.map((variant) => ({
      ...source,
      ...variant,
      sourceId: family.sourceId,
      support: variant.support ?? family.support ?? null,
      credit: family.credit ?? null,
      situation: variant.situation ?? null,
    }));
  });
}

export function application(
  subject: Subject,
  title: string,
  bank: Map<string, SourceQuestion>,
) {
  const chapter = subject.chapters.get(title);

  if (chapter) {
    for (const item of [...chapter.recommendedQuestions, ...chapter.examQuestions]) {
      const source = item.id && bank.get(item.id);

      if (source) {
        return { sourceKey: source.sourceKey, title: item.focus || item.label };
      }
    }
  }

  return null;
}

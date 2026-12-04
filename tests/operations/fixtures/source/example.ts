import type { Asset } from "../../../../packages/database/src/source";
import type { Bank } from "../../../../scripts/deploy/content/schema";

export function source(root: string): Bank & { root: string; assets: Asset[] } {
  return {
    root,
    manifest: { createdAt: "2026-01-01T00:00:00Z" },
    institutions: [{ slug: "enem", name: "Nome da carga", shortName: "Enem" }],
    subjects: [{ slug: "historia", name: "História", area: "Humanas", position: 1 }],
    exams: [
      {
        sourceKey: "prova",
        institutionSlug: "enem",
        title: "Título da carga",
        year: 2026,
        phase: "1",
        booklet: "A",
        kind: "vestibular",
        questionCount: 1,
        metadata: {},
      },
    ],
    questions: [
      {
        sourceKey: "questao",
        examSourceKey: "prova",
        number: 1,
        subjectSlug: "historia",
        kind: "objetiva",
        statement: [],
        context: null,
        metadata: {},
        hasSolution: false,
        aliases: [],
        choices: [],
        solution: null,
      },
    ],
    assets: [],
  };
}

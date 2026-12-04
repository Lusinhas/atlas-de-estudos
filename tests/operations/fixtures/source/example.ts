import type { SourcePackage } from "../../../../packages/database/src/source";

export function source(root: string): SourcePackage {
  return {
    root,
    manifest: {
      format: "atlas-content/1",
      counts: {},
      files: {},
      assets: { count: 0, bytes: 0 },
      createdAt: "2026-01-01T00:00:00Z",
    },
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
    courses: [],
    modules: [],
    lessons: [],
    courseLessons: [],
    prompts: [],
    models: [],
    repertoires: [],
    tracks: [],
    stages: [],
    coverage: [],
  };
}

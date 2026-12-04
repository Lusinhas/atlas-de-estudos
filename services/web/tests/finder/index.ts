import type { SearchResultDto } from "@atlas/core";

const id = "3202e2b4-ce79-42d3-9b31-b4407dc915f8";

export const catalog: SearchResultDto = {
  query: "escala",
  lessons: [
    {
      id,
      title: "Escala dos mapas",
      slug: "geografia--escala",
      courseSlug: "geografia",
      urlSlug: "escala-dos-mapas",
      subtitle: null,
      readingMinutes: 12,
    },
  ],
  questions: [
    {
      id,
      kind: "objetiva",
      number: 12,
      difficulty: null,
      hasSolution: true,
      subject: null,
      statementPreview: "Uma distância está marcada no mapa.",
      exam: {
        phase: "única",
        year: 2026,
        institution: { name: "Enem", slug: "enem", shortName: "Enem" },
      },
    },
  ],
  essays: [
    {
      id,
      title: "A cidade e seus mapas",
      slug: "cidade-e-mapas",
      year: 2025,
      institution: null,
      theme: "Cartografia",
    },
  ],
};

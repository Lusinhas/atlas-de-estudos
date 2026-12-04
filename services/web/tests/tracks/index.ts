import type { TrainingTrackDetailDto } from "@atlas/core";

const dated = { position: 0, description: "Percorra os três recursos." };
export const track: TrainingTrackDetailDto = {
  track: {
    id: "track",
    slug: "mapas",
    title: "Mapas",
    area: null,
    cover: null,
    itemCount: 3,
    stageCount: 1,
    ...dated,
  },
  stages: [
    {
      id: "etapa",
      slug: "ler",
      title: "Ler mapas",
      ...dated,
      items: [
        {
          id: "a",
          kind: "lesson",
          position: 0,
          note: null,
          essay: null,
          question: null,
          lesson: {
            id: "aula",
            slug: "mapa",
            urlSlug: "mapa",
            courseSlug: "geografia",
            title: "Escala",
            readingMinutes: 8,
          },
        },
        {
          id: "q",
          kind: "question",
          position: 1,
          note: "Compare as medidas.",
          lesson: null,
          essay: null,
          question: {
            id: "q",
            number: 7,
            statementPreview: "Escala?",
            difficulty: null,
            exam: {
              year: 2020,
              institution: { slug: "u", shortName: "U", name: "Universidade" },
            },
          },
        },
        {
          id: "e",
          kind: "essay",
          position: 2,
          note: null,
          lesson: null,
          question: null,
          essay: {
            id: "redacao",
            slug: "mapas",
            title: "O mapa da cidade",
            year: 2020,
          },
        },
      ],
    },
  ],
};

import type { CourseOutlineDto } from "@atlas/core";

const first = {
  id: "first",
  slug: "fisica--tempo",
  urlSlug: "tempo",
  courseSlug: "fisica",
  title: "Tempo e movimento",
  kind: "base" as const,
  readingMinutes: 8,
  module: { id: "module", title: "Cinemática", slug: "cinematica" },
};

export const outline: CourseOutlineDto = {
  course: {
    id: "course",
    title: "Física",
    slug: "fisica",
    area: "natureza",
    description: "Leia Física.",
  },
  stages: [
    {
      id: "stage",
      title: "Velocidade e distância",
      slug: "movimento",
      trackSlug: "treino-de-fisica",
      position: 0,
      description: "Percorra a sequência.",
      lessons: [first],
    },
  ],
  complements: [{ ...first, id: "extra", urlSlug: "revisao", title: "Revisão" }],
};

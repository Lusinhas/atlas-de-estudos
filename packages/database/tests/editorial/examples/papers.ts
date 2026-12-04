export function papers(createdAt: string) {
  return {
    essay_models: [
      {
        id: "00000000-0000-4000-8000-000000000004",
        slug: "modelo",
        sourceKey: null,
        promptId: null,
        institutionId: null,
        board: "",
        year: 2024,
        title: "Expressão",
        theme: "Arte",
        author: null,
        genre: null,
        score: "9,5",
        maxScore: "10",
        content: " [] ",
        comments: "[]",
        sourceUrl: null,
        criteriaUrl: null,
        createdAt,
      },
    ],
    essay_repertoires: [
      {
        id: "00000000-0000-4000-8000-000000000005",
        slug: "tinta",
        sourceKey: null,
        name: "Tinta",
        author: null,
        idea: "Pigmentos",
        uses: " []",
        limitNote: null,
        sourceUrl: null,
        createdAt,
      },
    ],
  };
}

import { expect, test } from "bun:test";
import {
  type InstitutionSlug,
  institutionFilterSchema,
  institutionRefDtoSchema,
  institutionSlugSchema,
  questionFilterSchema,
} from "../../src";

test("cadastros novos e bancas históricas usam a mesma seleção e referência", () => {
  const institutions: InstitutionSlug[] = [
    "enem",
    "fuvest",
    "unicamp",
    "unesp",
    "unifesp",
    "famema",
    "famerp",
    "santa-casa",
    "uerj",
    "uece",
    "uel",
    "ufu",
    "ita",
    "ime",
    "ufmg",
    "ufg",
    "instituto-2",
  ];
  const filter = questionFilterSchema.parse({ institutions });

  expect(filter.institutions).toEqual(institutions);

  for (const slug of institutions) {
    const reference = { slug, name: slug, shortName: slug };

    expect(institutionRefDtoSchema.parse(reference)).toEqual(reference);
  }
});

test("o filtro admite quarenta instituições distintas e recusa repetições", () => {
  const boards = Array.from({ length: 40 }, (_, index) => `banca-${index}`);

  expect(institutionFilterSchema.parse(boards)).toEqual(boards);
  expect(institutionFilterSchema.safeParse([...boards, "extra"]).success).toBe(false);
  expect(questionFilterSchema.safeParse({ institutions: ["ita", "ita"] }).success).toBe(
    false,
  );
});

test("o identificador de instituição exige um segmento canônico de URL", () => {
  const invalid = [
    "",
    "ITA",
    " ufmg",
    "ime ",
    "ação",
    "a/b",
    "a--b",
    "-ita",
    "ita-",
    "a.b",
    "a%2fb",
    "a\nb",
    "x".repeat(161),
  ];

  expect(institutionSlugSchema.parse("x".repeat(160))).toHaveLength(160);

  for (const slug of invalid) {
    expect(
      institutionRefDtoSchema.safeParse({ name: "Banca", shortName: "B", slug })
        .success,
    ).toBe(false);
    expect(institutionFilterSchema.safeParse([slug]).success).toBe(false);
  }
});

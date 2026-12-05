import { expect, test } from "@playwright/test";

test("abre o curso pelo endereço público de disciplina", async ({ page }) => {
  await page.route("**/api/cursos/matematica", (route) =>
    route.fulfill({
      json: {
        course: { id: "disciplina", slug: "matematica", title: "Matemática" },
        stages: [
          {
            id: "etapa",
            title: "Proporções",
            lessons: [
              {
                id: "aula",
                title: "Frações",
                courseSlug: "matematica",
                urlSlug: "fracoes",
              },
            ],
          },
        ],
        complements: [],
      },
    }),
  );

  await page.goto("/aulas/matematica");
  await expect(
    page.getByRole("heading", { name: "Matemática", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Frações" })).toHaveAttribute(
    "href",
    "/aulas/matematica/fracoes",
  );
});

test("abre o caderno especificado na edição e lista suas questões", async ({
  page,
}) => {
  await page.route("**/api/provas/caderno-dois?pagina=2", (route) =>
    route.fulfill({
      json: {
        exam: {
          id: "caderno-dois",
          title: "Prova de Matemática",
          year: 2025,
          institution: { slug: "enem", shortName: "Enem" },
        },
        questions: {
          items: [{ id: "questao-13", number: 13 }],
          total: 25,
          page: 2,
          pageSize: 24,
        },
      },
    }),
  );

  await page.goto("/provas/enem/2025?caderno=caderno-dois&pagina=2");
  await expect(
    page.getByRole("heading", { name: "Prova de Matemática" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Questão 13" })).toHaveAttribute(
    "href",
    "/questoes/questao-13",
  );
  await expect(page.getByRole("link", { name: "Anterior" })).toHaveAttribute(
    "href",
    "/provas/enem/2025?caderno=caderno-dois&pagina=1",
  );
});

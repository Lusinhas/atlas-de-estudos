import type { Page } from "@playwright/test";

export function question(page: Page, id: string, hints: string[]) {
  return page.route(`**/api/questions/${id}`, (route) =>
    route.fulfill({
      json: {
        id,
        title: "Questão de equações",
        statement: [{ type: "paragraph", text: "Determine o valor de x." }],
        subject: { id: "algebra", slug: "algebra", name: "Álgebra" },
        choices: [
          { id: "valor-dois", label: "A", text: "Valor 2" },
          { id: "valor-tres", label: "B", text: "Valor 3" },
        ],
        answer: "B",
        solution: [{ type: "paragraph", text: "A alternativa B resolve a equação." }],
        hints,
      },
    }),
  );
}

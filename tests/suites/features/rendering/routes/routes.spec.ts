import { expect, test } from "@playwright/test";
import { render, watch } from "./page";
import { content, routes } from "./routes";

test.describe.configure({ mode: "parallel" });

test.use({ screenshot: "only-on-failure", reducedMotion: "reduce" });

for (const [name, path] of Object.entries(routes)) {
  test(`a tela ${name} carrega e mantém o layout durante a rolagem`, async ({
    page,
    baseURL,
  }) => {
    const errors = await watch(page, new URL(path, baseURL).origin);
    const issues = await render(page, path, name, errors);

    expect(issues, path).toEqual([]);
    const expected = content[name as keyof typeof routes];

    if (expected) {
      await expect(page.getByRole("main")).toContainText(expected);
    }

    if (name === "curso") {
      await expect(page.getByRole("main").locator(".emblem").first()).toBeVisible();
    }

    if (name === "proposta") {
      await expect(
        page.getByRole("img", { name: "Escala", exact: true }),
      ).toBeVisible();
    }

    if (["leitura", "rapida", "exercicios", "exemplos"].includes(name)) {
      const active = page
        .getByRole("navigation", { name: "Etapas da aula" })
        .locator('a[aria-current="step"]');

      await expect(active).toHaveAttribute("href", path);
    }
  });
}

import { artworkTest, expect, test } from "../../inputs/browser";

import { notebook } from "./index";

test("a proposta aceita a primeira frase enquanto o JavaScript carrega", async ({
  page,
}) => {
  const scripts = Promise.withResolvers<void>();
  await page.route(/\.js(?:\?.*)?$/u, async (route) => {
    await scripts.promise;
    await route.continue();
  });

  const field = page.getByLabel("Texto da redação");
  const save = page.getByRole("button", { name: "Salvar rascunho" });
  const sentence = "Os nomes das ruas guardam a memória do bairro.";

  try {
    await page.goto("/redacoes/211523d0-8587-47fc-ab9a-d312d4f69a0b", {
      waitUntil: "commit",
    });
    await field.click();
    await page.keyboard.insertText(sentence);

    await expect(field).toBeFocused();
    await expect(field).toHaveValue(sentence);
    await expect(save).toBeDisabled();
  } finally {
    scripts.resolve();
  }

  await save.click();
  await expect(page.getByText("Alterações salvas no caderno.")).toBeVisible();
  await page.reload();
  await expect(field).toHaveValue(sentence);
});

test("a oficina salva o rascunho e abre os comentários do modelo", async ({ page }) => {
  await page.goto("/redacoes");
  await page.getByRole("link", { name: /Mapas da memória/ }).click();
  const command = page.getByRole("article").filter({ hasText: "escreva sobre o tema" });
  await expect(command).toContainText("Quem desenha os mapas da memória?");
  const map = page.getByRole("figure").filter({ hasText: "A praça em duas épocas" });
  await expect(map.getByRole("img", { name: "Mapa da praça" })).toBeVisible();
  await expect(map).toContainText("Os mapas mostram o crescimento da praça.");
  await expect(map.locator(":scope > figcaption")).toContainText("Arquivo municipal.");
  const draft = "A praça conserva lembranças de várias gerações.";
  const shortcut = page.getByRole("link", { name: "Ir ao rascunho" });
  const editor = page.getByLabel("Texto da redação");

  await shortcut.click();
  await expect(page).toHaveURL(/#rascunho$/u);
  await expect(editor).toBeInViewport();
  await expect(editor).toBeFocused();
  await shortcut.focus();
  await shortcut.press("Enter");
  await expect(editor).toBeFocused();
  await page.keyboard.insertText(draft);
  await page.getByRole("button", { name: "Salvar rascunho" }).click();
  await expect(page.getByText("Alterações salvas no caderno.")).toBeVisible();
  await notebook(page);
  await page.reload();
  await page
    .getByRole("combobox", { name: "Coleção", exact: true })
    .selectOption({ label: "Rascunhos" });
  await expect(page.getByText(draft, { exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Abrir conteúdo" }).click();
  await expect(page.getByLabel("Texto da redação")).toHaveValue(draft);
  await page
    .getByRole("navigation", { name: "Seções de estudo" })
    .getByRole("link", { name: "Redações" })
    .click();
  await page.getByRole("link", { name: /Explorar 1 modelo/ }).click();
  await page.getByRole("link", { name: /Atlas afetivo/ }).click();
  await expect(page.getByRole("article")).toContainText("A praça guarda histórias");
  const comments = page.locator("summary").filter({ hasText: /^Comentários$/ });
  const observation = page.getByText("O exemplo sustenta o argumento.");
  await expect(observation).toBeVisible();
  await comments.click();
  await expect(observation).toBeHidden();
  await comments.click();
  await expect(observation).toBeVisible();
});

artworkTest(
  "a proposta tem uma capa local quando a banca não fornece imagem",
  async ({ page }) => {
    await page.goto("/redacoes/211523d0-8587-47fc-ab9a-d312d4f69a0b");
    const cover = page.locator(".mastArt img");
    await expect(cover).toHaveAttribute("src", "/art/sections/proposal.png");
    await expect
      .poll(() => cover.evaluate((node) => (node as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);
  },
);

import { expect, test } from "@playwright/test";
import { closeBrowser, fixture } from "~/platform/hosting";

test("a abertura da unidade leva à primeira aula sem rolagem interna no texto", async ({
  page,
}) => {
  const site = await fixture();

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db.batch([
      db.prepare(`
        INSERT INTO lessons (id, module_id, slug, title, content, published_at, created_at)
        VALUES ('medir', 'unidade', 'medir', 'Medir um trajeto',
                '[]', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `),
      db
        .prepare(`
        INSERT INTO lesson_studies (source_key, document)
        VALUES ('medir', ?)
      `)
        .bind(
          JSON.stringify({
            unit: {
              title: "Medidas e escalas",
              lessons: [{ urlSlug: "unidades", title: "Unidades do desenho" }],
            },
          }),
        ),
    ]);

    await page.goto(`${site.origin}/aulas/matematica/medir`);
    const sequence = page.getByRole("navigation", { name: "Sequência de estudo" });
    const opening = sequence.getByRole("link", { name: /Abertura da unidade/ });
    await expect(opening).toHaveAttribute("href", "/aulas/matematica/unidades");
    await opening.click();
    await expect(page).toHaveURL(`${site.origin}/aulas/matematica/unidades`);
    const text = page.locator(".st-paper .rich p", {
      hasText: "Um centímetro representa dez metros.",
    });
    await expect(text.first()).toHaveCSS("overflow-y", "visible");
  } finally {
    await closeBrowser(page, site);
  }
});

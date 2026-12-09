import { expect, type Page } from "@playwright/test";
import type { Miniflare } from "miniflare";
import { onPhone } from "~/features/exams/boards/layout";
import { test } from "~/platform/hosting/site";
import { chooseOrder, filterBar, openSheet, option } from "./sort";

test.use({ reducedMotion: "reduce" });

test("Ordenar só aparece nas propostas quando a oficina tem mais de um ano", async ({
  page,
  site,
}) => {
  await page.goto(new URL("/redacoes", site.origin).href);
  await expect(await sorting(page)).toHaveCount(0);

  await publish(site.host);
  await page.goto(new URL("/redacoes", site.origin).href);
  await expect(await sorting(page)).toHaveCount(1);
  await expect(await option(page, "Instituição", /^BL\s*2$/)).toHaveCount(1);
});

test("os modelos contam a coleção inteira e ordenam do ano mais antigo", async ({
  page,
  site,
}) => {
  const rows = page
    .getByRole("list", { name: "Modelos de redação" })
    .getByRole("listitem");
  await publish(site.host);

  await page.goto(new URL("/redacoes/modelos?bancas=Serra", site.origin).href);
  await expect(rows).toHaveText([/Um rascunho antigo/]);
  await expect(await option(page, "Banca", /^(BL|Serra)\s*1$/)).toHaveCount(2);

  await page.goto(new URL("/redacoes/modelos", site.origin).href);
  await expect(rows).toHaveText([/Um trajeto a pé/, /Um rascunho antigo/]);
  await chooseOrder(page, "Mais antigas");
  await expect(page).toHaveURL((url) => url.searchParams.get("ordem") === "antigas");
  await expect(rows).toHaveText([/Um rascunho antigo/, /Um trajeto a pé/]);
});

async function sorting(page: Page) {
  if (onPhone(page)) {
    return (await openSheet(page)).getByRole("radio", { name: "Mais recentes" });
  }

  return filterBar(page).getByRole("button", { name: "Ordenar: Mais recentes" });
}

async function publish(host: Miniflare) {
  const db = await host.getD1Database("DB", "atlas-backend");

  await db.batch([
    db.prepare(`
      INSERT INTO essay_prompts (
          id, slug, institution_id, year, title, theme, context, metadata, created_at
      )
      VALUES (
          'praca', 'praca', 'banca', 2019, 'Praças da cidade', 'Convivência', '[]',
          '{"transcription":{"status":"verified"}}', CURRENT_TIMESTAMP
      )
    `),
    db.prepare(`
      INSERT INTO essay_models (
          id, slug, board, year, title, theme, content, comments, created_at
      )
      VALUES (
          'rascunho', 'rascunho', 'Serra', 2020, 'Um rascunho antigo', 'Mobilidade',
          '[]', '[]', CURRENT_TIMESTAMP
      )
    `),
  ]);
}

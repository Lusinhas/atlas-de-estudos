import { expect } from "@playwright/test";
import { address } from "~/features/practice/context/address";
import { enrol } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";
import { showDraft } from "./draft";

test.use({ reducedMotion: "reduce" });

const activity = "/redacoes/atividades/convocacao-comunitaria";

test("o rascunho salva sozinho depois de uma pausa na digitação", async ({
  page,
  site,
}) => {
  await enrol(page, site);
  await page.goto(address(site, activity));
  await showDraft(page);
  const draft = page.getByRole("textbox", { name: "Texto da redação" });
  const state = page.locator(".wr-draft-state");

  await draft.fill("Convocamos os moradores para a reunião");
  await expect(state).toContainText("Alterações não salvas");
  await expect(state).toContainText(/Salvo na sua conta às \d{2}:\d{2}/, {
    timeout: 5000,
  });
  await expect(state).toContainText("6 palavras");

  await page.reload();
  await showDraft(page);
  await expect(page.getByRole("textbox", { name: "Texto da redação" })).toHaveValue(
    "Convocamos os moradores para a reunião",
  );
});

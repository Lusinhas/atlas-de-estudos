import { expect, test } from "@playwright/test";
import { notebookSite } from "~/features/notebook/account/site";
import { admit, student } from "~/platform/accounts";
import { question } from "~/platform/fixtures";

test.describe.configure({ timeout: 90_000 });
test.use({ trace: "off", video: "off", screenshot: "off" });

const cases = [
  ["no-preference", "sai com animação antes de deixar a lista"],
  ["reduce", "sai de imediato com movimento reduzido"],
] as const;

for (const [reducedMotion, title] of cases) {
  test(`um registro filtrado do caderno ${title}`, async ({ page, context }) => {
    const site = await notebookSite();

    try {
      const { token } = await student(site);
      await admit(context, site, token);
      await page.goto(`${site.origin}/questoes/${question}`);
      await page
        .getByRole("textbox", { name: "Anotação sobre a questão" })
        .fill("Conferir a escala.");
      await page.getByRole("button", { name: "Salvar anotação" }).click();
      await expect(page.locator(".toast-card")).toContainText("Anotação salva.");

      await page.emulateMedia({ reducedMotion });
      await page.goto(`${site.origin}/caderno`);
      const note = page.getByRole("article").filter({ hasText: "Conferir a escala." });
      await expect(note).toBeVisible();
      await page.evaluate(watchExit);

      await page.getByRole("searchbox", { name: "Pesquisar" }).fill("zzzzinexistente");
      await expect(note).toHaveCount(0);
      await expect(
        page.getByText("Nenhum registro corresponde à seleção."),
      ).toBeVisible();

      const exit = await page.evaluate(
        () =>
          Reflect.get(window, "rowExit") as { animated?: boolean; removed?: boolean },
      );
      expect(exit.removed).toBe(true);
      expect(exit.animated).toBe(reducedMotion === "no-preference");
    } finally {
      await site.close();
    }
  });
}

function watchExit() {
  const list = document.querySelector(".nb-rows");
  const exit: { animated?: boolean; removed?: boolean } = {};
  Reflect.set(window, "rowExit", exit);

  if (!list?.parentElement) {
    return;
  }

  const observer = new MutationObserver((records) => {
    for (const record of records) {
      const target = record.target as Element;

      if (record.type === "attributes" && target.hasAttribute("data-exiting")) {
        const running = target.getAnimations({ subtree: true });
        exit.animated ??= running.some((item) => item.playState === "running");
      }

      const removed = [...record.removedNodes].some(
        (node) => node instanceof Element && node.matches(".nb-record, .nb-rows"),
      );

      if (removed && exit.animated !== undefined) {
        exit.removed = true;
        observer.disconnect();
      }
    }
  });

  observer.observe(list.parentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["data-exiting"],
  });
}

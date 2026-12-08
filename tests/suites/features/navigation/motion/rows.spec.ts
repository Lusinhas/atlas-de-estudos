import { expect, test } from "@playwright/test";
import { enter, notebookSite, student } from "~/features/notebook/account/site";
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
      await enter(context, site, token);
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
        () => Reflect.get(window, "rowExit") as number[],
      );
      expect(exit).toHaveLength(2);
      const [start, end] = exit;

      if (reducedMotion === "reduce") {
        expect(end - start).toBeLessThan(100);
      } else {
        expect(end - start).toBeGreaterThanOrEqual(120);
      }
    } finally {
      await site.close();
    }
  });
}

function watchExit() {
  const list = document.querySelector(".nb-rows");
  const times: number[] = [];
  Reflect.set(window, "rowExit", times);

  if (!list?.parentElement) {
    return;
  }

  const observer = new MutationObserver((records) => {
    for (const record of records) {
      const target = record.target as Element;

      if (record.type === "attributes" && target.hasAttribute("data-exiting")) {
        times[0] ??= performance.now();
      }

      const removed = [...record.removedNodes].some(
        (node) => node instanceof Element && node.matches(".nb-record, .nb-rows"),
      );

      if (removed && times.length === 1) {
        times.push(performance.now());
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

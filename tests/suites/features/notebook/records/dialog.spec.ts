import { expect, type Locator, test } from "@playwright/test";
import { enter, notebookSite, student } from "~/features/notebook/account/site";

test.describe.configure({ timeout: 90_000 });

test("duas teclas Escape seguidas fecham a confirmação sem travar a remoção", async ({
  page,
  context,
}) => {
  const site = await notebookSite();

  try {
    const { token } = await student(site);
    await enter(context, site, token);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(`${site.origin}/caderno`);
    await page.getByRole("button", { name: "Nova anotação" }).click();
    await page.getByRole("textbox", { name: "Título", exact: true }).fill("Escalas");
    await page
      .getByRole("textbox", { name: "Anotação", exact: true })
      .fill("Conferir a escala do mapa.");
    await page.getByRole("button", { name: "Salvar anotação" }).click();

    const note = page.getByRole("article").filter({ hasText: "Conferir a escala" });
    const remove = note.getByRole("button", { name: "Remover registro" });
    const confirmation = page.getByRole("alertdialog", {
      name: "Remover registro do caderno?",
    });

    await remove.click();
    await expect(confirmation.getByRole("button", { name: "Cancelar" })).toBeFocused();
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");

    await expect(page.locator("dialog")).toHaveCount(0);
    await expect(remove).toBeFocused();

    await remove.click();
    await expect(confirmation).toBeVisible();
    const closing = await watch(confirmation, "data-closing");
    const leaving = await watch(note, "data-leaving");
    await confirmation.getByRole("button", { name: "Remover registro" }).click();

    await expect(
      page.getByRole("heading", { name: "Comece seu caderno" }),
    ).toBeVisible();
    await expect(note).toHaveCount(0);
    expect(await closing.jsonValue()).toContain("confirmed");
    expect(await leaving.jsonValue()).not.toHaveLength(0);
    await expect(page.getByRole("heading", { name: "Seus registros" })).toBeFocused();
  } finally {
    await site.close();
  }
});

function watch(target: Locator, attribute: string) {
  return target.evaluateHandle((node, name) => {
    const seen: string[] = [];
    const observer = new MutationObserver(() => {
      const value = node.getAttribute(name);

      if (value !== null) {
        seen.push(value);
      }
    });

    observer.observe(node, { attributes: true, attributeFilter: [name] });

    return seen;
  }, attribute);
}

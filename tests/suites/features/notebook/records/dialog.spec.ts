import { expect, type Locator, type Page, test } from "@playwright/test";
import { notebookSite } from "~/features/notebook/account/site";
import { admit, student } from "~/platform/accounts";

test.describe.configure({ timeout: 90_000 });

test("duas teclas Escape seguidas fecham a confirmação sem travar a remoção", async ({
  page,
  context,
}) => {
  const site = await notebookSite();

  try {
    const { token } = await student(site);
    await admit(context, site, token);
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
    await settled(confirmation);
    expect(await pressTwice(page, "Escape")).toEqual([true, true]);

    await expect(page.locator("dialog")).toHaveCount(0);
    await expect(remove).toBeFocused();

    await remove.click();
    await expect(confirmation).toBeVisible();
    const closing = await watch(confirmation, "data-closing");
    const leaving = await watch(note, "data-leaving");
    await confirmation.getByRole("button", { name: "Remover registro" }).click();

    await expect(
      page.getByRole("heading", { name: "Nenhum registro no caderno" }),
    ).toBeVisible();
    await expect(note).toHaveCount(0);
    expect(await closing.jsonValue()).toContain("confirmed");
    expect(await leaving.jsonValue()).not.toHaveLength(0);
    await expect(page.getByRole("heading", { name: "Seus registros" })).toBeFocused();
  } finally {
    await site.close();
  }
});

async function pressTwice(page: Page, key: string) {
  const times = await page.evaluateHandle((name) => {
    const list: boolean[] = [];
    window.addEventListener(
      "keydown",
      (event) => {
        if (event.key === name) {
          list.push(document.querySelector("dialog") !== null);
        }
      },
      { capture: true },
    );

    return list;
  }, key);
  const held = await holdExit(page);

  await page.keyboard.press(key);
  await page.keyboard.press(key);
  const resumed = await held.evaluate((list) => {
    for (const animation of list) {
      animation.play();
    }

    return list.length;
  });

  expect(resumed).toBeGreaterThan(0);

  return times.jsonValue();
}

function holdExit(page: Page) {
  return page.evaluateHandle(() => {
    const held: Animation[] = [];
    const observer = new MutationObserver(() => {
      const dialog = document.querySelector<HTMLElement>("dialog[data-closing]");

      if (!dialog) {
        return;
      }

      observer.disconnect();

      for (const animation of dialog.getAnimations({ subtree: true })) {
        const effect = animation.effect;

        if (effect instanceof KeyframeEffect && effect.target === dialog) {
          animation.pause();
          held.push(animation);
        }
      }
    });

    observer.observe(document.documentElement, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-closing"],
    });

    return held;
  });
}

function settled(dialog: Locator) {
  return dialog.evaluate(async (node) => {
    const opening = node.getAnimations({ subtree: true }).filter((animation) => {
      const effect = animation.effect;

      return effect instanceof KeyframeEffect && effect.target === node;
    });

    await Promise.allSettled(opening.map((animation) => animation.finished));
  });
}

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

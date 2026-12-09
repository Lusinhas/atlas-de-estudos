import { expect, type Locator, test } from "@playwright/test";
import { finder } from "~/features/search/finder/field";
import { holdSearch, searched } from "./held";

test.use({ reducedMotion: "no-preference" });

interface Frame {
  height: number;
  footer: boolean;
  label: string;
}

test("da primeira letra à primeira consulta, o painel cresce sem tranco e diz que busca", async ({
  page,
}) => {
  const held = await holdSearch(page, "es");

  try {
    await page.goto("/");
    const search = await finder(page);
    const menu = page.locator(".search-menu");
    await search.fill("e");
    await expect(menu.getByRole("status")).toHaveText("Sugestões para começar");
    await settle(menu);

    const stop = await record(menu);
    const request = searched(page, "es");
    await search.press("s");
    await request;
    await expect(menu.getByRole("status")).toHaveText("Buscando…");
    await settle(menu);

    const sampled = await stop();
    const first = sampled.findIndex((frame) => frame.footer);
    const settled = sampled.at(-1)?.height ?? 0;
    expect(first).toBeGreaterThanOrEqual(0);
    expect(sampled[first].height).toBeLessThan(settled - 10);
    expect(
      sampled.filter((frame) => frame.footer).map((frame) => frame.label),
    ).not.toContain("Sugestões para começar");
  } finally {
    held.resolve();
  }
});

test("com movimento reduzido, a lista ocupada esmaece depois do atraso, sem transição", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const held = await holdSearch(page, "escal");

  try {
    await page.goto("/");
    const search = await finder(page);
    const list = page.locator(".search-menu").getByRole("listbox");
    await search.fill("esca");
    await expect(page.getByRole("option", { name: /Aula esca/ })).toBeVisible();

    const request = searched(page, "escal");
    await search.press("l");
    await request;
    await expect(list).toHaveCSS("transition-delay", "0.24s");
    await expect(list).toHaveCSS("transition-duration", "0s");
    await expect(list).toHaveCSS("opacity", "0.55");
  } finally {
    held.resolve();
  }
});

function settle(menu: Locator) {
  return menu.evaluate((element) =>
    Promise.allSettled(element.getAnimations().map((motion) => motion.finished)),
  );
}

async function record(menu: Locator) {
  const recorder = await menu.evaluateHandle(async (element) => {
    const frames: Frame[] = [];
    let recording = true;
    const sample = () => {
      frames.push({
        height: element.getBoundingClientRect().height,
        footer: !!element.querySelector(".all-results"),
        label: element.querySelector("[role=status]")?.textContent ?? "",
      });
    };
    const loop = () => {
      if (recording) {
        sample();
        requestAnimationFrame(loop);
      }
    };

    await new Promise((started) => requestAnimationFrame(started));
    loop();

    return {
      stop: () => {
        recording = false;
        sample();
        return frames;
      },
    };
  });

  return () => recorder.evaluate(({ stop }) => stop());
}

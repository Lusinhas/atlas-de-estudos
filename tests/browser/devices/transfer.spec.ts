import { expect, test } from "../../inputs/browser";

import { lesson, notebook, saveNote } from "../study";
import { connectFirst, connectSecond, synchronize } from "./index";

test("dois perfis independentes compartilham a anotação por frase", async ({
  browser,
  page,
  baseURL,
}, info) => {
  await page.goto(lesson);
  const text = "Rever a escala durante a próxima leitura.";
  await saveNote(page, text);
  const phrase = await connectFirst(page);
  await synchronize(page);
  const { userAgent, viewport, deviceScaleFactor, isMobile, hasTouch } =
    info.project.use;
  const context = await browser.newContext({
    baseURL,
    userAgent,
    viewport,
    deviceScaleFactor,
    isMobile,
    hasTouch,
    locale: "pt-BR",
  });

  try {
    const second = await context.newPage();
    await second.goto("/caderno");
    await expect(
      second.getByRole("heading", { name: "Comece seu caderno" }),
    ).toBeVisible();
    await connectSecond(second, phrase);
    await synchronize(second);
    await notebook(second);
    await second.reload();
    await expect(second.getByText(text, { exact: true })).toBeVisible();
  } finally {
    await context.close();
  }
});

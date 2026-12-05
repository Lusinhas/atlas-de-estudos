import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { expect, type Page } from "@playwright/test";
import { packet } from "./packet";

export { questionId } from "./packet";

const browserModule = "/pilot-download.js";
const entry = new URL(
  "../../../services/web/src/data/offline/download/index.ts",
  import.meta.url,
);

export async function download(page: Page) {
  const data = await packet(page.request);
  const { id } = data.lesson.lesson;
  const module = execFileSync(
    "bun",
    ["build", fileURLToPath(entry), "--format=esm", "--target=browser", "--minify"],
    { encoding: "utf8" },
  );
  await page.route(browserModule, (route) =>
    route.fulfill({ contentType: "text/javascript", body: module }),
  );
  await page.route(`/api/offline/${id}`, (route) => route.fulfill({ json: data }));

  await page.goto("/caderno/sem-rede");
  const estimate = await page.evaluate(
    async ({ id, url }) => {
      const { prepareOffline, saveOffline } = await import(url);
      const shell = await fetch("/caderno/sem-rede/assets/shell.json");
      const { cache, bytes } = await shell.json();
      await caches.open(cache);

      const plan = await prepareOffline(id);
      await saveOffline(plan);

      return { actual: plan.readerBytes, expected: bytes };
    },
    { id, url: browserModule },
  );
  expect(estimate.expected).toBeGreaterThan(0);
  expect(estimate.actual).toBe(estimate.expected);

  const active = await page.evaluate(
    async () => (await navigator.serviceWorker.ready).active?.scriptURL,
  );
  expect(new URL(active ?? "").pathname).toBe("/estudo-offline.js");

  await page.reload();
  const link = page.getByRole("link", { name: "Abrir sem rede" });
  await expect(link).toBeVisible();

  return id;
}

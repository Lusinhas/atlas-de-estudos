import type { Page } from "@playwright/test";
import { compareRegion } from "~/appearance/capture";
import type { CatalogPage } from "~/appearance/catalog";

type Session = { page: Page; origin: string };

export async function inspectScreen(
  sessions: Session[],
  screen: CatalogPage,
  prefix: string,
) {
  const status = await Promise.allSettled(
    sessions.map(({ page, origin }) => navigate(page, origin, screen.path)),
  );
  const issues = status.flatMap((side, index) =>
    side.status === "rejected"
      ? [`Falha ao abrir ${sessions[index].origin}${screen.path}: ${side.reason}`]
      : [],
  );

  if (issues.length) {
    return [{ name: "rota", issues, pixels: null }];
  }

  const results = [];
  for (const { name, selector, expected } of screen.regions) {
    const [left, right] = sessions.map(({ page }) => page.locator(selector));
    const comparison = await compareRegion(left, right, `${prefix}-${name}`, {
      horizontal: true,
      expected,
    });

    results.push({ name, ...comparison });
  }

  return results;
}

async function navigate(page: Page, origin: string, path: string) {
  const url = new URL(path, origin);
  const response = await page.goto(url.href, { waitUntil: "load", timeout: 30_000 });

  if (response?.status() !== 200 || page.url() !== url.href) {
    throw new Error(
      `HTTP ${response?.status() ?? "sem resposta"} ou redirecionamento.`,
    );
  }

  const main = page.getByRole("main");
  await main.getByRole("heading", { level: 1 }).first().waitFor();

  if (url.searchParams.get("modo") === "exercicios") {
    await main
      .getByRole("button", {
        name: "Iniciar verificação",
        exact: true,
        disabled: false,
      })
      .waitFor();
  }

  await page.evaluate(() => document.fonts.ready);
}

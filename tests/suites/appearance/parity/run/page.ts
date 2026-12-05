import type { Page } from "@playwright/test";
import { compareRegion } from "~/appearance/capture";
import type { CatalogPage } from "~/appearance/catalog";
import { measureLayout } from "~/appearance/parity/layout";
import { reveal, type StateCase, stateRegion } from "~/appearance/parity/states";

import { compareBoard } from "./board";

type Session = { page: Page; origin: string };

export async function inspectScreen(
  sessions: Session[],
  screen: CatalogPage | StateCase,
  prefix: string,
) {
  const status = await Promise.allSettled(
    sessions.map(async ({ page, origin }, side) => {
      await navigate(page, origin, screen.path);
      if ("steps" in screen) {
        await reveal(page, side ? "candidate" : "reference", screen);
      }
    }),
  );
  const issues = status.flatMap((side, index) =>
    side.status === "rejected"
      ? [
          `Falha na ${index ? "candidata" : "referência"} em ${screen.path}: ${side.reason}`,
        ]
      : [],
  );

  if (issues.length) {
    return [{ name: "steps" in screen ? "estado" : "rota", issues, pixels: null }];
  }

  const results = [];
  for (const region of screen.regions) {
    const { name, expected } = region;
    const [left, right] = sessions.map(({ page }, side) =>
      "target" in region
        ? stateRegion(page, side ? "candidate" : "reference", region.target)
        : page.locator(region.selector),
    );
    const comparison =
      "kind" in region && region.kind === "institution-link"
        ? await compareBoard(left, right.page(), expected, screen.path)
        : await compareRegion(left, right, `${prefix}-${name}`, {
            horizontal: true,
            expected,
            motion: "motion" in screen ? screen.motion : undefined,
          });

    results.push({ name, ...comparison });
  }

  if ("steps" in screen) {
    const [{ page: reference }, { page: candidate }] = sessions;
    results.push(...(await measureLayout(reference, candidate, screen, prefix)));
  }

  return results;
}

async function navigate(page: Page, origin: string, path: string) {
  await page.mouse.move(0, 0);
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

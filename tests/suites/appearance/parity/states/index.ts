import type { Page } from "@playwright/test";
import type { CatalogPage } from "~/appearance/catalog";
import type { Gap } from "~/appearance/parity/layout";
import {
  applySteps,
  type Side,
  type Step,
  selector,
  stateTimeout,
  type Target,
} from "./action";
import { catalogStates } from "./catalog";
import { platformStates } from "./platform";
import { notes, readingStates } from "./reading";

export type StateCase = {
  name: string;
  path: string;
  steps: Step[];
  only?: "desktop" | "mobile";
  destinations?: readonly string[];
  motion?: "no-preference";
  local?: true;
  restricted?: true;
  before?: Target;
  verify?(page: Page): Promise<void>;
  state: Target;
  gaps?: Gap[];
  dividers?: Gap[];
  regions: { name: string; target: Target; expected?: string }[];
};

export const states = [...readingStates, ...catalogStates, ...platformStates].flatMap(
  (entry): StateCase[] =>
    entry.before
      ? [
          {
            name: `${entry.name}-antes`,
            path: entry.path,
            steps: [],
            state: entry.before,
            regions: [{ name: "estado-inicial", target: entry.before }],
          },
          entry,
        ]
      : [entry],
);

export async function reveal(page: Page, side: Side, state: StateCase) {
  await page.emulateMedia({ reducedMotion: state.motion ?? "reduce" });
  const timeout = state.local ? 15_000 : stateTimeout;
  await applySteps(page, side, state.steps, timeout);
  if (state.steps.at(-1)?.method !== "hover") {
    await page.mouse.move(0, 0);
  }

  if (state.destinations?.length) {
    const url = new URL(page.url());
    if (!state.destinations.includes(url.pathname + url.search)) {
      await page.waitForURL(
        (target) =>
          state.destinations?.includes(target.pathname + target.search) ?? false,
        { timeout },
      );
    }
  }
  await page
    .locator(selector(state.state, side))
    .waitFor({ state: "visible", timeout });
  await state.verify?.(page);
}

export function stateRegion(page: Page, side: Side, target: Target) {
  return page.locator(selector(target, side));
}

export function catalogReadingStates(pages: CatalogPage[]): StateCase[] {
  return pages.flatMap<StateCase>((page) => {
    const stage = page.regions.find(({ name }) => name === "etapa");

    if (page.name.startsWith("curso-") && stage?.expected) {
      const title = JSON.stringify(stage.expected);
      const item = `main details:has(> summary:has-text(${title}))`;

      return [
        {
          name: `${page.name}-etapa-aberta`,
          path: page.path,
          steps: [{ method: "open" as const, target: item }],
          state: `${item}[open]`,
          regions: [{ name: "etapa", target: item, expected: stage.expected }],
        },
      ];
    }

    if (page.name.startsWith("aula-")) {
      return [
        {
          name: `${page.name}-notas-abertas`,
          path: page.path,
          steps: [{ method: "click" as const, target: `${notes} > summary` }],
          state: `${notes}[open]`,
          regions: [{ name: "notas", target: notes }],
        },
      ];
    }

    return [];
  });
}

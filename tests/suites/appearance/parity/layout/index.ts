import type { Page } from "@playwright/test";
import type { StateCase } from "~/appearance/parity/states";
import { anchors, compareGap } from "./distance";
import { compareDivider } from "./divider";

export { layoutCases } from "./cases";
export type { Gap } from "./distance";
export { compareDivider, compareGap };

export async function measureLayout(
  reference: Page,
  candidate: Page,
  state: StateCase,
  prefix: string,
) {
  const results = [];

  for (const gap of state.gaps ?? []) {
    const measurement = await compareGap(
      anchors(reference, "reference", gap),
      anchors(candidate, "candidate", gap),
    );
    results.push({ name: gap.name, ...measurement });
  }

  for (const divider of state.dividers ?? []) {
    const measurement = await compareDivider(
      anchors(reference, "reference", divider),
      anchors(candidate, "candidate", divider),
      `${prefix}-${divider.name}`,
    );
    results.push({ name: divider.name, ...measurement });
  }

  return results;
}

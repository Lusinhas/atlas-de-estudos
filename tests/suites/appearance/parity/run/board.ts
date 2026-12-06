import { expect, type Locator, type Page } from "@playwright/test";
import { compareRegion } from "~/appearance/capture";

export async function compareBoard(
  reference: Locator,
  candidate: Page,
  expected: string | undefined,
  destination: string,
  prefix?: string,
) {
  if (!expected) {
    return { issues: ["banca sem nome publicado"], pixels: null };
  }

  const checks = await Promise.allSettled([
    inspectReference(reference, expected, destination),
    inspectGroup(candidate, expected, destination),
  ]);

  const issues = checks.flatMap((check, side) =>
    check.status === "rejected"
      ? [`${side ? "candidata" : "referência"}: ${check.reason}`]
      : [],
  );

  if (!prefix || issues.length) {
    return { issues, pixels: null };
  }

  const group = candidate.getByRole("group", { name: "Filtrar por instituição" });
  const previous = reference
    .page()
    .getByRole("group", { name: "Filtrar por instituição" });
  if (await previous.count()) {
    return compareRegion(previous, group, prefix);
  }

  const former = reference
    .page()
    .locator('main section[aria-labelledby="exam-boards"]');
  const labels = await former.getByRole("link").allTextContents();
  const current = await group.locator("label").allTextContents();
  const names = (items: string[]) => items.map((item) => item.trim()).sort();
  if (JSON.stringify(names(labels)) !== JSON.stringify(names(current))) {
    return { issues: ["a lista de instituições mudou"], pixels: null };
  }

  return {
    issues: [],
    pixels: null,
    excludedFromLegacy: ["Seletor de instituições"],
  };
}

async function inspectReference(
  reference: Locator,
  expected: string,
  destination: string,
) {
  const page = reference.page();
  if (
    await page
      .getByRole("group", { name: "Filtrar por instituição", exact: true })
      .count()
  ) {
    return inspectGroup(page, expected, destination);
  }

  if (expected === "Todas") {
    await expect(reference).toHaveCount(1);
    await expect(
      reference.getByRole("heading", { name: "Escolha uma instituição" }),
    ).toBeVisible();
    await expect(reference.locator("a[aria-current]")).toHaveCount(0);
  } else {
    await inspectLink(reference, expected, "/provas");
  }
}

async function inspectGroup(page: Page, expected: string, destination: string) {
  const group = page.getByRole("group", {
    name: "Filtrar por instituição",
    exact: true,
  });
  await expect(group).toHaveCount(1);
  const all = group.getByRole("link", { name: "Todas", exact: true });
  const selected =
    expected === "Todas"
      ? all
      : group.getByRole("checkbox", { name: expected, exact: true });
  const filtered = new URL(destination, page.url());
  filtered.searchParams.delete("instituicoes");
  filtered.searchParams.delete("pagina");
  await expect(all).toHaveAttribute("href", filtered.pathname + filtered.search);
  await expect(selected).toHaveAccessibleName(expected);

  if (expected === "Todas") {
    await expect(group.locator("input:checked")).toHaveCount(0);
    await expect(all).toHaveAttribute("aria-current", "true");
  } else {
    await expect(selected).toBeChecked();
    await expect(all).not.toHaveAttribute("aria-current", "true");
  }

  const dimensions = await selected.evaluate((node) => {
    const panel = node.closest("fieldset");
    const wrap = panel?.getBoundingClientRect();
    const hitArea = node instanceof HTMLInputElement ? node.labels?.[0] : node;
    const bounds = (hitArea ?? node).getBoundingClientRect();

    return {
      width: bounds.width,
      height: bounds.height,
      inside:
        !!wrap &&
        bounds.left >= wrap.left &&
        bounds.right <= wrap.right &&
        bounds.top >= wrap.top &&
        bounds.bottom <= wrap.bottom &&
        wrap.left >= 0 &&
        wrap.right <= innerWidth,
    };
  });
  expect(dimensions.width).toBeGreaterThanOrEqual(44);
  expect(dimensions.height).toBeGreaterThanOrEqual(44);
  expect(dimensions.inside).toBe(true);
  await checkFocus(selected);
}

async function inspectLink(link: Locator, label: string, destination: string) {
  await expect(link).toHaveCount(1);
  await expect(link).toBeVisible();
  await expect(link).toHaveAccessibleName(label);
  await expect(link).toHaveAttribute("href", destination);
  await expect(link).toHaveAttribute("aria-current", "true");
  await checkFocus(link);
}

async function checkFocus(link: Locator) {
  expect(
    await link.evaluate((node) => (node as HTMLElement).tabIndex),
  ).toBeGreaterThanOrEqual(0);
  await link.focus();
  try {
    await expect(link).toBeFocused();
  } finally {
    await link.evaluate((node) => (node as HTMLElement).blur());
  }
}

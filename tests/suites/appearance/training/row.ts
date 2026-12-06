import type { Locator } from "@playwright/test";

type Selectors = {
  number: string;
  title: string;
  details: string;
  action: string;
};

export async function readActivity(row: Locator, selectors: Selectors, index: number) {
  const [number, title, action, toggle] = [
    row.locator(selectors.number),
    row.locator(selectors.title),
    row.locator(selectors.action),
    row.getByRole("button"),
  ];
  const required = [number, title, action, toggle];
  const present = await Promise.all(
    required.map(async (node) => (await node.count()) === 1 && node.isVisible()),
  );
  if (!present.every(Boolean) || !(await action.isEnabled())) {
    return;
  }

  const [order, text, details, link, href, titleLink] = await Promise.all([
    number.textContent(),
    title.textContent(),
    row.locator(selectors.details).allTextContents(),
    action.textContent(),
    action.getAttribute("href"),
    title.getAttribute("href"),
  ]);
  const labels = details.map(normalize);
  const name = normalize(text);
  const activity = normalize(link);
  const ordinal = (await row.getAttribute("value")) ?? String(index);
  if (
    !href?.startsWith("/") ||
    href.startsWith("//") ||
    (titleLink !== null && titleLink !== href) ||
    order !== ordinal ||
    order !== String(index)
  ) {
    return;
  }

  const completion = await readCompletion(toggle, activity, name, labels);
  if (!completion) {
    return;
  }

  return { order, name, labels, activity, href, completion };
}

async function readCompletion(
  button: Locator,
  action: string,
  title: string,
  details: string[],
) {
  const [pressed, text, label, enabled] = await Promise.all([
    button.getAttribute("aria-pressed"),
    button.textContent(),
    button.getAttribute("aria-label"),
    button.isEnabled(),
  ]);
  const state = pressed === "true" ? "Reabrir" : "Concluir";
  const names = [title, [...details, title].join(" · ")];
  if (
    !["false", "true"].includes(pressed ?? "") ||
    !names.some((name) => label === `${state}: ${action} · ${name}`)
  ) {
    return;
  }

  return { pressed, text: normalize(text), enabled };
}

function normalize(value: string | null) {
  return value?.replace(/\s+/g, " ").trim() ?? "";
}

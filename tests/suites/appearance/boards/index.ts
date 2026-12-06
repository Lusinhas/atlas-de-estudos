import type { Page } from "@playwright/test";
import { archiveControls } from "~/appearance/archives/scope";
import type { Control } from "~/appearance/parity/discovery";
import type { Operation, Side } from "~/appearance/parity/exploration/contract";

type Choice = { side: Side; slug: string; path: string; href?: string };
export type ArchiveStep = { side: Side; slug: string; path: string };

const key = "instituicoes";
const base = "https://atlas.invalid";
const selection = (url: URL) =>
  url.searchParams
    .getAll(key)
    .flatMap((v) => v.split(","))
    .filter(Boolean);
const relative = (url: URL) => url.pathname + url.search + url.hash;

export async function choices(reference: Control[], candidate: Control[]) {
  const recognized = new Map<Control, Choice>();
  if (!reference.length || !candidate.length) return recognized;
  const left = reference[0].locator.page();
  const right = candidate[0].locator.page();
  const scope = await archiveControls(left, right);
  if (!scope) return recognized;
  const address = new URL(left.url());
  const former = scope.original.getByRole("link");
  const fields = scope.group.getByRole("checkbox");
  const board = candidate.filter(
    (c) => c.frame === "main" && c.type === "checkbox" && c.field === key,
  );
  for (const current of board) {
    if (
      !current.name ||
      !/^[\p{L}\d_-]{1,100}$/u.test(current.value) ||
      !(await current.source.and(fields).count())
    )
      continue;
    const links = reference.filter(
      (c) => c.frame === "main" && c.tag === "a" && c.name === current.name,
    );
    const matches = [];
    for (const link of links) {
      if (await link.source.and(former).count()) matches.push(link);
    }

    if (
      matches.length !== 1 ||
      board.filter((c) => c.value === current.value).length !== 1
    )
      continue;
    const original = matches[0];
    const target = new URL((await original.source.getAttribute("href")) ?? "", address);
    const selected = selection(address);
    const destinations = selection(target);
    if (
      target.origin !== address.origin ||
      target.pathname !== address.pathname ||
      !(
        destinations.includes(current.value) ||
        (selected.includes(current.value) && !destinations.includes(current.value))
      )
    )
      continue;
    const choice = { slug: current.value, path: relative(address) };
    recognized.set(original, { ...choice, side: "reference", href: relative(target) });
    recognized.set(current, { ...choice, side: "candidate" });
  }

  const clear = new URL(right.url());
  clear.searchParams.delete(key);
  clear.searchParams.delete("pagina");
  const reset = scope.group.getByRole("link", { name: "Todas", exact: true });
  for (const control of candidate.filter(
    (c) => c.tag === "a" && c.name === "Todas" && c.frame === "main",
  )) {
    if (
      recognized.size &&
      (await control.source.and(reset).count()) &&
      new URL((await control.source.getAttribute("href")) ?? "", right.url()).href ===
        clear.href
    ) {
      recognized.set(control, {
        side: "candidate",
        slug: "",
        path: relative(address),
        href: relative(clear),
      });
    }
  }

  return recognized;
}

export function afterChoice(choice: Choice, operation: Operation): ArchiveStep {
  const url = new URL(choice.path, base);
  let path = choice.path;
  if (choice.href && (operation === "click" || operation === "enter")) {
    path = choice.href;
  } else if (!choice.href && (operation === "click" || operation === "space")) {
    const selected = new Set(selection(url));
    if (!selected.delete(choice.slug)) selected.add(choice.slug);
    url.searchParams.delete(key);
    url.searchParams.delete("pagina");
    for (const value of selected) url.searchParams.append(key, value);
    path = relative(url);
  }

  return { side: choice.side, slug: choice.slug, path };
}

function signature(url: URL) {
  const params = new URLSearchParams(url.searchParams);
  const boards = selection(url).sort();
  params.delete(key);
  params.sort();
  return JSON.stringify([url.pathname, params.toString(), boards, url.hash]);
}

export async function arrive(
  page: Page,
  step: ArchiveStep,
  side: Side,
  origin: string,
) {
  const current = new URL(page.url());
  const expected = new URL(step.path, origin);
  if (
    expected.origin !== origin ||
    current.origin !== origin ||
    expected.pathname !== "/provas"
  )
    throw new Error("Destino inválido para o filtro de instituições.");
  const matches = (url: URL) =>
    url.origin === expected.origin && signature(url) === signature(expected);
  if (side !== step.side && current.href !== expected.href) {
    const response = await page.goto(expected.href, {
      waitUntil: "domcontentloaded",
      timeout: 5000,
    });
    if (!response?.ok())
      throw new Error("A mesma seleção de instituições não carregou na outra página.");
  }
  await page.waitForURL(matches, { waitUntil: "commit", timeout: 5000 }).catch(() => {
    throw new Error("O gesto não produziu a seleção esperada no arquivo de provas.");
  });
  if (side === "candidate") {
    const group = page.getByRole("group", {
      name: "Filtrar por instituição",
      exact: true,
    });
    const checked = await group
      .getByRole("checkbox")
      .evaluateAll((fields) =>
        fields
          .flatMap((field) =>
            field instanceof HTMLInputElement && field.checked ? [field.value] : [],
          )
          .sort(),
      );
    const expectedSlugs = selection(expected).sort();
    const cleared = await group
      .getByRole("link", { name: "Todas", exact: true })
      .getAttribute("aria-current");
    if (
      JSON.stringify(checked) !== JSON.stringify(expectedSlugs) ||
      (cleared === "true") !== !expectedSlugs.length
    ) {
      throw new Error(
        "Os controles de instituições não representam o filtro aplicado aos cadernos.",
      );
    }
  }
}

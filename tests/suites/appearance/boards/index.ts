import type { Locator, Page } from "@playwright/test";
import { archiveControls, archiveLocation } from "~/appearance/archives/scope";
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

async function members(controls: Control[], region: Locator) {
  const matches = await Promise.all(
    controls.map(async (control) =>
      (await control.source.and(region).count()) ? control : undefined,
    ),
  );
  return matches.filter((control) => control !== undefined);
}

export async function choices(reference: Control[], candidate: Control[]) {
  const recognized = new Map<Control, Choice>();
  if (!reference.length || !candidate.length) {
    return recognized;
  }

  const left = reference[0].locator.page();
  const right = candidate[0].locator.page();
  const scope = await archiveControls(left, right);
  if (!scope) {
    return recognized;
  }

  const address = new URL(left.url());
  const selected = selection(address);
  const fields = await members(
    candidate.filter(
      (control) =>
        control.frame === "main" &&
        control.type === "checkbox" &&
        control.field === key &&
        control.name &&
        /^[\p{L}\d_-]{1,100}$/u.test(control.value),
    ),
    scope.group.getByRole("checkbox"),
  );
  const names = new Set(fields.map((control) => control.name));
  const originals = await members(
    reference.filter(
      (control) =>
        control.frame === "main" && control.tag === "a" && names.has(control.name),
    ),
    scope.original.getByRole("link"),
  );
  const links = await Promise.all(
    originals.map(async (control) => ({
      control,
      target: URL.parse((await control.source.getAttribute("href")) ?? "", address),
    })),
  );

  for (const field of fields) {
    const matches = links.filter(({ control }) => control.name === field.name);
    if (
      matches.length !== 1 ||
      fields.filter((other) => other.value === field.value).length !== 1
    ) {
      continue;
    }

    const { control, target } = matches[0];
    if (
      !target ||
      target.origin !== address.origin ||
      target.pathname !== address.pathname
    ) {
      continue;
    }

    const adds = selection(target).includes(field.value);
    if (adds === selected.includes(field.value)) {
      continue;
    }

    recognized.set(control, {
      slug: field.value,
      path: relative(address),
      side: "reference",
      href: relative(target),
    });
    recognized.set(field, {
      slug: field.value,
      path: relative(new URL(right.url())),
      side: "candidate",
    });
  }

  const clear = new URL(right.url());
  clear.searchParams.delete(key);
  clear.searchParams.delete("pagina");
  const resets = await members(
    candidate.filter(
      (control) =>
        control.frame === "main" && control.tag === "a" && control.name === "Todas",
    ),
    scope.group.getByRole("link", { name: "Todas", exact: true }),
  );
  if (recognized.size && resets.length === 1) {
    const reset = resets[0];
    const destination = URL.parse(
      (await reset.source.getAttribute("href")) ?? "",
      right.url(),
    );
    if (destination?.href === clear.href) {
      recognized.set(reset, {
        side: "candidate",
        slug: "",
        path: relative(new URL(right.url())),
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
    if (!selected.delete(choice.slug)) {
      selected.add(choice.slug);
    }

    url.searchParams.delete(key);
    url.searchParams.delete("pagina");
    for (const value of selected) {
      url.searchParams.append(key, value);
    }

    path = relative(url);
  }

  return { side: choice.side, slug: choice.slug, path };
}

export async function submission(
  control: Control,
  step: ArchiveStep,
  operation: Operation,
) {
  const url = new URL(step.path, control.locator.page().url());
  const apply =
    operation === "click" ||
    (step.slug ? operation === "space" : operation === "enter");
  if (step.side !== "candidate" || !apply) return url.href;
  const draft = await control.source.evaluate((node) => {
    const form = node.closest("form");
    if (!form) return [];
    const fields = new FormData(form);
    return ["busca", "anos"].flatMap((name) => {
      const value = fields.get(name);
      return typeof value === "string" ? [[name, value.trim()]] : [];
    });
  });
  for (const [name, value] of draft) {
    url.searchParams.delete(name);
    if (value) url.searchParams.set(name, value);
  }

  return url.href;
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
  ) {
    throw new Error("Destino inválido para o filtro de instituições.");
  }

  const matches = (url: URL) =>
    url.origin === expected.origin &&
    archiveLocation(url) === archiveLocation(expected);
  if (side !== step.side && !matches(current)) {
    const response = await page.goto(expected.href, {
      waitUntil: "domcontentloaded",
      timeout: 5000,
    });
    if (!response?.ok()) {
      throw new Error("A mesma seleção de instituições não carregou na outra página.");
    }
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

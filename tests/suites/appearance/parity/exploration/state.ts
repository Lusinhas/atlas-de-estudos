import { createHash } from "node:crypto";
import type { Page } from "@playwright/test";
import { type Control, discover, pairControls } from "~/appearance/parity/discovery";
import { perform } from "./actions";
import {
  type ExplorationOptions,
  type Sessions,
  type Side,
  type Step,
  sides,
  type Visit,
} from "./contract";

export type Inventory = Partial<Record<Side, Control[]>>;

export function digest(value: unknown) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

export function route(address: string) {
  const url = new URL(address);
  url.searchParams.sort();
  const identity =
    /^\/(?:conta|cadastro|entrar|verificar-email|sincronizar)(?:\/|$)/.test(
      url.pathname,
    ) || url.searchParams.has("conta");
  const privateKey = /token|secret|password|senha|credential|code|email/i;
  if (
    url.username ||
    url.password ||
    (url.hash &&
      (identity || !/^#[\p{L}\d_-]{1,100}$/u.test(decodeURIComponent(url.hash)))) ||
    [...url.searchParams].some(
      ([key, value]) =>
        privateKey.test(key) ||
        /(?:token|secret|password|senha|credential|code|email)=|[^\s@]+@[^\s@]+\.[^\s@]+/i.test(
          value,
        ),
    )
  ) {
    throw new Error("destino com parâmetros pessoais ou de autenticação");
  }

  return url.pathname + url.search + url.hash;
}

export async function inventory(sessions: Sessions, active: Side[]) {
  const result: Inventory = {};
  const routes: Partial<Record<Side, string>> = {};
  const keys = await Promise.all(
    active.map(async (side) => {
      const page = sessions[side];
      await page.waitForLoadState("domcontentloaded", { timeout: 5000 });
      await page.waitForFunction(
        () =>
          document.fonts.status === "loaded" &&
          !document
            .getAnimations()
            .some(
              (animation) =>
                (animation.pending || animation.playState === "running") &&
                Number.isFinite(Number(animation.effect?.getComputedTiming().endTime)),
            ),
        undefined,
        { timeout: 5000 },
      );
      const content = await page.evaluate(async () => {
        await new Promise<void>((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done())),
        );
        const visible = [
          [...document.body.querySelectorAll("*")].flatMap((node) => {
            if (
              !node.checkVisibility({ opacityProperty: true, visibilityProperty: true })
            ) {
              return [];
            }

            const css = getComputedStyle(node);
            return [
              [
                node.localName,
                [...node.childNodes]
                  .filter((child) => child.nodeType === Node.TEXT_NODE)
                  .map((child) => child.textContent?.trim())
                  .join(" "),
                [
                  "data-state",
                  "src",
                  "href",
                  "alt",
                  "d",
                  "points",
                  "aria-live",
                  "aria-hidden",
                  "aria-valuenow",
                  "aria-pressed",
                ].map(
                  (name) =>
                    node.getAttribute(name)?.replaceAll(location.origin, "") ?? "",
                ),
                node.hasAttribute("open"),
                css.color,
                css.backgroundColor,
                css.backgroundImage.replaceAll(location.origin, ""),
                css.border,
                css.transform,
                css.display,
                css.visibility,
                css.pointerEvents,
                css.clipPath,
                node.matches(":focus-visible"),
                css.gridTemplateRows,
                css.width,
                css.height,
              ],
            ];
          }),
          [...document.querySelectorAll("select")].map((field) =>
            [...field.options].map((option) => [
              option.label,
              option.value,
              option.selected,
              option.disabled,
            ]),
          ),
          [
            ...document.querySelectorAll<HTMLInputElement>(
              'input:is([type="text"],[type="search"],[type="number"],[type="range"]), textarea',
            ),
          ].map((input) => input.value),
        ];
        const bytes = new TextEncoder().encode(JSON.stringify(visible));
        const hash = await crypto.subtle.digest("SHA-256", bytes);
        return Array.from(new Uint8Array(hash), (byte) =>
          byte.toString(16).padStart(2, "0"),
        ).join("");
      });
      const controls = await discover(page);
      result[side] = controls;
      routes[side] = route(page.url());
      return [
        side,
        routes[side],
        controls.map((control) => [control.key, control.state]),
        content,
      ];
    }),
  );
  return { id: digest(keys), routes, controls: result };
}

export function paired(controls: Inventory) {
  const reference = controls.reference ?? [];
  const candidate = controls.candidate ?? [];
  const match = pairControls(reference, candidate);
  const handled = new Set(
    match.pairs.flatMap((pair) => [pair.reference, pair.candidate]),
  );
  const pairs: Partial<Record<Side, Control>>[] = [...match.pairs];
  for (const side of sides) {
    for (const control of controls[side] ?? []) {
      if (!handled.has(control)) {
        pairs.push({ [side]: control });
      }
    }
  }

  return {
    pairs,
    issues: controls.reference && controls.candidate ? match.issues : [],
  };
}

export async function replay<T>(
  sessions: Sessions,
  options: ExplorationOptions<T>,
  node: Visit,
) {
  await Promise.all(
    node.sides.map(async (side) => {
      const page = sessions[side];
      const origin =
        side === "reference" ? options.referenceOrigin : options.candidateOrigin;
      const destination = new URL(node.path, origin);
      route(destination.href);
      if (
        destination.origin !== origin ||
        (options.authorize && !(await options.authorize(destination.href, side)))
      ) {
        throw new Error(`entrada recusada em ${side}`);
      }
      await page.mouse.move(0, 0);
      const response = await page.goto(destination.href, {
        waitUntil: "load",
        timeout: 10000,
      });
      if (!response?.ok()) {
        throw new Error(`HTTP ${response?.status() ?? "indisponível"} em ${side}`);
      }

      for (const step of node.steps) {
        await replayStep(page, step, side);
      }
    }),
  );
  const state = await inventory(sessions, node.sides);
  if (node.state && state.id !== node.state) {
    throw new Error("o estado reconstruído diverge do estado anteriormente observado");
  }

  return state;
}

async function replayStep(page: Page, step: Step, side: Side) {
  const endpoint = step[side];
  if (!endpoint) {
    return;
  }

  if (step.operation === "back") {
    await back(page, endpoint.destination);
    return;
  }

  const deadline = performance.now() + 3500;
  let control: Control | undefined;
  do {
    control = (await discover(page)).find((item) => item.key === endpoint.key);
    if (!control && performance.now() < deadline) {
      await page.evaluate(
        () => new Promise<void>((done) => requestAnimationFrame(() => done())),
      );
    }
  } while (!control && performance.now() < deadline);
  if (!control) {
    throw new Error("controle do caminho ausente ao reconstruir estado");
  }
  await perform(control, step.operation, endpoint.value);
  await page.waitForLoadState("domcontentloaded", { timeout: 5000 });
}

export async function back(page: Page, expected: string) {
  await page.goBack({ waitUntil: "domcontentloaded", timeout: 5000 });
  if (route(page.url()) !== expected) {
    throw new Error("o histórico não retornou à rota de origem");
  }
}

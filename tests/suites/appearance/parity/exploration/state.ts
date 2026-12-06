import { createHash } from "node:crypto";
import type { Page } from "@playwright/test";
import { arrive, choices } from "~/appearance/boards";
import { type Control, discover, pairControls } from "~/appearance/parity/discovery";
import { stableSurface } from "~/appearance/parity/settling";
import { perform } from "./actions";
import {
  type ExplorationOptions,
  type Observation,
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
  const observation: Observation = {};
  const routes: Partial<Record<Side, string>> = {};
  const keys = await Promise.all(
    active.map(async (side) => {
      const page = sessions[side];
      const { content, controls } = await stableSurface(page, () => discover(page));
      result[side] = controls;
      routes[side] = route(page.url());
      const choices = controls.map((control) => [control.key, control.state]);
      observation[side] = {
        route: routes[side],
        controls: digest(choices),
        surface: content,
      };
      return [side, routes[side], choices, content];
    }),
  );
  return { id: digest(keys), routes, controls: result, observation };
}

export async function paired(controls: Inventory) {
  const reference = controls.reference ?? [];
  const candidate = controls.candidate ?? [];
  const archive = await choices(reference, candidate);
  const match = pairControls(
    reference.filter((c) => !archive.has(c)),
    candidate.filter((c) => !archive.has(c)),
  );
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
    archive,
    issues: controls.reference && controls.candidate ? match.issues : [],
  };
}

export async function replay<T>(
  sessions: Sessions,
  options: Pick<
    ExplorationOptions<T>,
    "authorize" | "referenceOrigin" | "candidateOrigin"
  >,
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
        await replayStep(page, step, side, origin);
      }
    }),
  );
  const state = await inventory(sessions, node.sides);
  if (node.state && state.id !== node.state) {
    const different = node.sides.flatMap((side) => {
      const before = node.observation?.[side];
      const after = state.observation[side];
      if (!before || !after) {
        return [];
      }

      return (["route", "controls", "surface"] as const)
        .filter((field) => before[field] !== after[field])
        .map((field) => `${side}.${field}`);
    });
    const detail = different.length ? `: ${different.join(", ")}` : "";
    throw new Error(
      `o estado reconstruído diverge do estado anteriormente observado${detail}`,
    );
  }

  return state;
}

async function replayStep(page: Page, step: Step, side: Side, origin: string) {
  const endpoint = step[side];
  if (!endpoint) {
    if (step.archive) await arrive(page, step.archive, side, origin);
    return;
  }

  if (step.operation === "back") {
    await back(page, endpoint.destination);
    return;
  }

  const deadline = performance.now() + 3500;
  let control: Control | undefined;
  do {
    const { controls } = await stableSurface(page, () => discover(page));
    control = controls.find((item) => item.key === endpoint.key);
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
  if (step.archive) await arrive(page, step.archive, side, origin);
}

export async function back(page: Page, expected: string) {
  const origin = new URL(page.url()).origin;
  const arrival = (url: URL) => url.origin === origin && route(url.href) === expected;
  const commit = { waitUntil: "commit", timeout: 5000 } as const;
  if (arrival(new URL(page.url()))) {
    await page.waitForURL((url) => !arrival(url), commit);
  }

  await page.goBack(commit);
  await page.waitForURL(arrival, commit);
}

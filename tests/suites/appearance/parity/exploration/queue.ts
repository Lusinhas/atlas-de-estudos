import { join } from "node:path";
import { afterChoice, arrive, submission } from "~/appearance/boards";
import type { Control } from "~/appearance/parity/discovery";
import { canNavigate, deferred, perform, stepsFor } from "./actions";
import type {
  ActionResult,
  ExplorationOptions,
  ExplorationReport,
  Sessions,
  Side,
  Step,
  Visit,
} from "./contract";
import { back, digest, type Inventory, inventory, paired, route } from "./state";

export function append(list: string[], message: string) {
  if (!list.includes(message)) {
    list.push(message);
  }
}

export async function plan<T>(
  controls: Inventory,
  node: Visit,
  options: ExplorationOptions<T>,
  report: ExplorationReport,
) {
  if (node.returnTo) {
    const step: Step = { operation: "back" };
    for (const side of node.sides) {
      const target = node.returnTo[side];
      if (target) {
        step[side] = {
          key: "browser:back",
          tag: "document",
          type: "navigation",
          frame: "main",
          role: "document",
          name: "Voltar",
          destination: target,
          context: "",
          state: "",
        };
      }
    }

    return [{ step, key: digest(step) }];
  }

  const { pairs, issues, archive } = await paired(controls);
  for (const issue of issues) {
    append(report.issues, `${node.state}: ${issue}`);
  }

  const entries: Entry[] = [];
  for (let offset = 0; offset < pairs.length; offset += 8) {
    const batch = pairs.slice(offset, offset + 8);
    const menus = await Promise.all(batch.map((pair) => readTargets(pair, node.sides)));
    for (const menu of menus) {
      const control = menu.pair.reference ?? menu.pair.candidate;
      const choice = control && archive.get(control);
      if (choice) {
        for (const step of menu.steps)
          step.archive = afterChoice(choice, step.operation);
      }
      entries.push(...(await authorizeSteps(menu, node, options, report)));
    }
  }

  return entries;
}

type Entry = { step: Step; key: string };

type Pair = Partial<Record<Side, Control>>;

async function readTargets(pair: Pair, sides: Side[]) {
  const links: Partial<Record<Side, string>> = {};
  const notes: string[] = [];
  const [steps] = await Promise.all([
    stepsFor(pair, (note) => append(notes, note)),
    ...sides.map(async (side) => {
      const item = pair[side];
      if (item?.destination) {
        links[side] = await item.locator.evaluate(
          (node) => node.closest("a")?.href || "",
        );
      }
    }),
  ]);

  return { pair, links, notes, steps: [...steps] };
}

async function authorizeSteps<T>(
  menu: Awaited<ReturnType<typeof readTargets>>,
  node: Visit,
  options: ExplorationOptions<T>,
  report: ExplorationReport,
) {
  const { pair, links, notes, steps } = menu;
  const entries: Entry[] = [];
  const reserved = new Set<Side>();
  for (const side of node.sides) {
    const item = pair[side];
    if (!item) {
      continue;
    }

    const reason = await restriction(item, links[side], side, options, report);
    if (reason) {
      append(report.deferred, `${side} ${node.path} ${item.key}: ${reason}`);
      reserved.add(side);
    }
  }

  for (const note of notes) {
    append(
      report.limitations,
      `${node.path} ${(pair.reference ?? pair.candidate)?.key}: ${note}`,
    );
  }

  for (const step of steps) {
    if (!["hover", "focus"].includes(step.operation)) {
      for (const side of reserved) {
        delete step[side];
      }
    }

    if (!step.reference && !step.candidate) {
      continue;
    }

    const key = digest(step);
    if (!node.done.includes(key)) {
      entries.push({ step, key });
    }
  }

  return entries;
}

async function restriction<T>(
  item: Control,
  href: string | undefined,
  side: Side,
  options: ExplorationOptions<T>,
  report: ExplorationReport,
) {
  const reason = deferred(item, options.mode);
  if (item.destination) {
    append(report.destinations, `${side} ${item.destination}`);
  }

  if (!href) {
    return reason;
  }

  const origin =
    side === "reference" ? options.referenceOrigin : options.candidateOrigin;
  const target = new URL(href);
  if (target.origin !== origin || !["http:", "https:"].includes(target.protocol)) {
    return "destino externo";
  }

  try {
    append(report.destinations, `${side} ${route(href)}`);
    if (!reason && options.authorize && !(await options.authorize(href, side))) {
      return "destino recusado pelo host";
    }
  } catch {
    return "destino restrito";
  }

  return reason;
}

export async function exercise<T>(
  pages: Sessions,
  options: ExplorationOptions<T>,
  report: ExplorationReport,
  node: Visit,
  step: Step,
  targets: Partial<Record<Side, Control>>,
) {
  const active = node.sides.filter((side) => !!step[side]);
  const observed = step.archive ? node.sides : active;
  const record: ActionResult = {
    state: node.state ?? "",
    step,
    outcome: step.archive
      ? "redesigned"
      : active.length === 2
        ? "compared"
        : options.candidateOnly && active[0] === "candidate"
          ? "candidate-only"
          : "unpaired",
    issues: [],
  };
  if (!step.archive && active.length === 1 && node.sides.length === 2) {
    record.issues.push(`A interação só pôde ser exercitada em ${active[0]}.`);
  }

  const traces: Partial<Record<Side, T>> = {};
  const prefix = join(
    options.output,
    `action-${report.actions.length + 1}-${digest(step).slice(0, 12)}`,
  );
  const sources = new Map(observed.map((side) => [side, route(pages[side].url())]));
  const before = new Map(
    active.map((side) => [side, new Set(pages[side].context().pages())]),
  );
  const outcomes = await Promise.allSettled(
    active.map(async (side) => {
      if (step.operation === "back") {
        const target = step[side]?.destination;
        if (!target) {
          throw new Error("o histórico não contém destino de retorno");
        }
        traces[side] = await options.observeAction(
          pages[side],
          () => back(pages[side], target),
          true,
        );
        return;
      }

      const control = targets[side];
      if (!control) {
        throw new Error("controle ausente na execução");
      }

      if (step.archive && side === "candidate") {
        const destination = await submission(control, step.archive, step.operation);
        step = { ...step, archive: { ...step.archive, path: route(destination) } };
        record.step = step;
      }

      const navigation = await canNavigate(control, step.operation);
      traces[side] = await options.observeAction(
        pages[side],
        () =>
          perform(
            control,
            step.operation,
            step[side]?.value,
            navigation && options.interceptNavigation,
          ),
        navigation,
      );
    }),
  );
  if (options.signal?.aborted) {
    return;
  }

  for (const [index, outcome] of outcomes.entries()) {
    if (outcome.status === "rejected") {
      record.outcome = "failed";
      record.issues.push(`Falha em ${active[index]}: ${failure(outcome.reason)}`);
    }
  }
  record.motion = structuredClone(traces);
  try {
    if (record.outcome === "compared") {
      record.issues.push(
        ...options.compareMotion(traces.reference as T, traces.candidate as T),
      );
      const footage = await options.compareFrames?.(
        traces.reference as T,
        traces.candidate as T,
        `${prefix}-movimento`,
      );
      record.footage = footage;
      record.issues.push(...(footage?.issues ?? []));
    }

    if (record.outcome === "redesigned" && step.archive) {
      const side = step.archive.side;
      const other = side === "reference" ? "candidate" : "reference";
      const origin =
        side === "reference" ? options.referenceOrigin : options.candidateOrigin;
      const mirror =
        other === "reference" ? options.referenceOrigin : options.candidateOrigin;
      await arrive(pages[side], step.archive, side, origin);
      const actual = route(pages[side].url());
      if (
        options.authorize &&
        !(await options.authorize(new URL(actual, mirror).href, other))
      )
        throw new Error("O filtro não está autorizado na página de comparação.");
      await arrive(pages[other], { ...step.archive, path: actual }, other, mirror);
      step = { ...step, archive: { ...step.archive, path: actual } };
      record.step = step;
    }

    if (record.outcome === "compared" || record.outcome === "redesigned") {
      record.evidence = prefix;
      const layout = await options.compareLayout(
        pages.reference,
        pages.candidate,
        prefix,
      );
      record.layout = layout;
      record.issues.push(...layout.issues);
    }

    const next = await inventory(pages, observed);
    record.next = next.id;
    record.routes = next.routes;
    for (const [side, path] of Object.entries(next.routes)) {
      append(report.destinations, `${side} ${path}`);
    }

    if (
      record.outcome !== "failed" &&
      !report.states.some((s) => s.id === next.id) &&
      !report.pending.some((v) => !v.returnTo && v.state === next.id)
    ) {
      report.pending.push({
        path: node.path,
        sides: observed,
        steps: [...node.steps, step],
        state: next.id,
        observation: next.observation,
        done: [],
      });
    }

    if (record.outcome !== "failed" && step.operation !== "back") {
      const returnTo = Object.fromEntries(
        observed.flatMap((side) => {
          const source = sources.get(side);
          return source && source !== next.routes[side] ? [[side, source]] : [];
        }),
      );
      const navigated = observed.filter((side) => returnTo[side]);
      const scheduled = report.pending.some(
        (visit) =>
          visit.state === next.id &&
          digest(visit.returnTo ?? null) === digest(returnTo),
      );
      const covered = report.actions.some(
        (action) =>
          action.state === next.id &&
          action.step.operation === "back" &&
          navigated.every((side) => action.step[side]?.destination === returnTo[side]),
      );
      if (navigated.length && !scheduled && !covered) {
        report.pending.push({
          path: node.path,
          sides: observed,
          steps: [...node.steps, step],
          state: next.id,
          observation: next.observation,
          returnTo,
          done: [],
        });
      }
    }

    const opened = new Map<string, Side[]>();
    for (const side of active) {
      for (const popup of pages[side]
        .context()
        .pages()
        .filter((p) => !before.get(side)?.has(p))) {
        try {
          await popup.waitForLoadState("domcontentloaded", { timeout: 3000 });
          const address = new URL(popup.url());
          const origin =
            side === "reference" ? options.referenceOrigin : options.candidateOrigin;
          if (address.origin === origin) {
            const path = route(address.href);
            append(report.destinations, `${side} ${path}`);
            const enabled = opened.get(path) ?? [];
            if (!enabled.includes(side)) {
              enabled.push(side);
            }
            opened.set(path, enabled);
          }
        } finally {
          await popup.close();
        }
      }
    }

    for (const [path, sides] of opened) {
      const known =
        report.pending.some(
          (n) => n.path === path && sides.every((side) => n.sides.includes(side)),
        ) || report.states.some((n) => sides.every((side) => n.routes[side] === path));
      if (!known) {
        report.pending.push({ path, sides, steps: [], done: [] });
      }
    }
  } catch (error) {
    record.outcome = "failed";
    record.issues.push(failure(error));
  }

  if (options.signal?.aborted) {
    return;
  }

  report.actions.push(record);
  for (const issue of record.issues) {
    append(report.issues, `${node.state} ${step.operation}: ${issue}`);
  }
}

export function failure(error: unknown) {
  if (error instanceof Error) {
    return error.message.split("\n")[0].replace(/https?:\/\/\S+/g, "[origem]");
  }

  return "falha de observação";
}

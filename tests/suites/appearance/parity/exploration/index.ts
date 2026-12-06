import { join } from "node:path";
import type { Dialog, Request, Response, Route } from "@playwright/test";
import { serveArtwork } from "~/appearance/hosting/artwork";
import type { Control } from "~/appearance/parity/discovery";
import { remaining } from "~/appearance/parity/scheduling";
import {
  type ExplorationOptions,
  type ExplorationReport,
  type Sessions,
  type Side,
  type Step,
  sides,
  type Visit,
} from "./contract";
import { append, exercise, failure, plan } from "./queue";
import { replay, route } from "./state";

export type {
  ActionResult,
  ExplorationOptions,
  ExplorationReport,
  Sessions,
  Visit,
} from "./contract";

function fresh(paths: string[]): ExplorationReport {
  return {
    complete: false,
    states: [],
    actions: [],
    issues: [],
    deferred: [],
    limitations: [],
    destinations: [],
    blocked: [],
    pending: [...new Set(paths)].map((path) => ({
      path,
      sides: [...sides],
      steps: [],
      done: [],
    })),
  };
}

function validate<T>(options: ExplorationOptions<T>) {
  for (const value of Object.values(options.limits)) {
    if (!Number.isSafeInteger(value) || value < 1) {
      throw new Error("O orçamento de exploração precisa usar inteiros positivos.");
    }
  }

  for (const origin of [options.referenceOrigin, options.candidateOrigin]) {
    const url = new URL(origin);
    for (const path of options.paths) {
      const entry = new URL(path, url);
      if (!path.startsWith("/") || entry.origin !== url.origin) {
        throw new Error("Informe entradas relativas à origem da sessão.");
      }
      route(entry.href);
    }

    if (url.origin !== origin || !["http:", "https:"].includes(url.protocol)) {
      throw new Error("Forneça uma origem HTTP completa, sem caminho ou credenciais.");
    }

    if (
      options.mode === "disposable" &&
      !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
    ) {
      throw new Error(
        "A exploração com escrita exige duas origens descartáveis locais.",
      );
    }
  }

  if (options.mode === "public" && !options.authorize) {
    throw new Error("A exploração pública exige autorização de leitura do host.");
  }
}

async function guards<T>(
  sessions: Sessions,
  options: ExplorationOptions<T>,
  report: ExplorationReport,
) {
  const cleanup: (() => Promise<void>)[] = [];
  if (sessions.reference.context() === sessions.candidate.context()) {
    throw new Error("A referência e a candidata precisam de contextos independentes.");
  }
  report.network ??= [];
  const network = report.network;
  report.denied ??= [];
  const denied = report.denied;
  for (const side of sides) {
    const context = sessions[side].context();
    const refused = new WeakSet<Request>();
    const origin =
      side === "reference" ? options.referenceOrigin : options.candidateOrigin;
    const record = (request: Request, status: number | null) => {
      if (options.signal?.aborted) {
        return;
      }

      const url = new URL(request.url());
      const path = url.origin === origin ? url.pathname : "[externo]";

      if (
        !network.some(
          (entry) =>
            entry.side === side &&
            entry.method === request.method() &&
            entry.path === path &&
            entry.status === status,
        )
      ) {
        network.push({ side, method: request.method(), path, status });
        append(
          report.issues,
          `${side} ${request.method()} ${path}: ${status ?? "falha de rede"}`,
        );
      }
    };
    const response = (result: Response) => {
      if (result.status() >= 400) {
        record(result.request(), result.status());
      }
    };
    const failed = (request: Request) => {
      if (
        !refused.has(request) &&
        request.failure()?.errorText !== "net::ERR_ABORTED"
      ) {
        record(request, null);
      }
    };
    const dialog = async (native: Dialog) => {
      if (native.type() !== "alert") {
        append(
          report.limitations,
          `${side}: caixa nativa ${native.type()} dispensada; a confirmação requer um cenário dedicado`,
        );
      }
      await native.dismiss().catch(() => {});
    };
    context.on("dialog", dialog);
    context.on("response", response);
    context.on("requestfailed", failed);
    const guard = async (request: Route) => {
      const req = request.request();
      const address = new URL(req.url());
      const publicWrite = options.mode === "public" && req.method() !== "GET";
      const outbound =
        address.origin !== origin && ["http:", "https:"].includes(address.protocol);
      if (outbound && (await serveArtwork(request, address))) {
        return;
      }

      let forbidden = false;
      if (req.isNavigationRequest() && ["http:", "https:"].includes(address.protocol)) {
        try {
          route(address.href);
          forbidden =
            address.origin !== origin ||
            Boolean(
              options.authorize && !(await options.authorize(address.href, side)),
            );
        } catch {
          forbidden = true;
        }
      }

      if (publicWrite || outbound || forbidden) {
        refused.add(req);
        const method = req.method();
        const path = outbound ? "[externo]" : address.pathname;
        if (
          !denied.some(
            (entry) =>
              entry.side === side && entry.method === method && entry.path === path,
          )
        ) {
          denied.push({ side, method, path });
        }

        append(
          report.deferred,
          `${side} requisição ${req.method()} bloqueada pela política de exploração`,
        );
        await request.abort("blockedbyclient");
      } else {
        await request.fallback();
      }
    };
    await context.route("**/*", guard);
    cleanup.push(async () => {
      context.off("dialog", dialog);
      context.off("response", response);
      context.off("requestfailed", failed);
      await context.unroute("**/*", guard);
    });
  }

  return cleanup;
}

export async function explore<T>(
  sessions: Sessions,
  options: ExplorationOptions<T>,
): Promise<ExplorationReport> {
  validate(options);
  const report = options.resume
    ? structuredClone(options.resume)
    : fresh(options.paths);
  report.complete = false;
  delete report.stopped;
  const baseline = { states: report.states.length, actions: report.actions.length };
  const deadline = performance.now() + options.limits.milliseconds;
  const outside = options.signal;
  const budget = new AbortController();
  const stopped = () => (outside?.aborted ? "interrupção" : "tempo");
  options = {
    ...options,
    signal: outside ? AbortSignal.any([outside, budget.signal]) : budget.signal,
  };
  let active = {
    sessions,
    options,
    release: undefined as (() => Promise<void>) | undefined,
  };
  let cleanup = await guards(sessions, options, report);
  const menus = new Map<string, { key: string; step: Step }[]>();
  let stopAction: (() => void) | undefined;
  let shutdown: Promise<unknown> | undefined;
  const interrupt = () => {
    stopAction?.();
    shutdown ??= Promise.allSettled(
      sides.map((side) => active.sessions[side].context().close()),
    );
  };
  options.signal?.addEventListener("abort", interrupt, { once: true });
  const timer =
    options.limits.milliseconds <= 2_147_483_647
      ? setTimeout(() => budget.abort(), Math.max(0, deadline - performance.now()))
      : undefined;
  timer?.unref();

  async function release() {
    await shutdown;
    await Promise.allSettled(cleanup.map((close) => close()));
    await active.release?.();
  }

  try {
    await options.onProgress?.(report);
    while (report.pending.length) {
      if (options.signal?.aborted) {
        report.stopped = stopped();
        break;
      }

      if (
        performance.now() >= deadline ||
        report.actions.length - baseline.actions >= options.limits.actions
      ) {
        report.stopped = performance.now() >= deadline ? "tempo" : "interações";
        break;
      }

      const node = report.pending.shift() as Visit;
      try {
        const next = await options.reset?.(node.path);
        if (next) {
          const scoped = {
            ...options,
            referenceOrigin: next.referenceOrigin,
            candidateOrigin: next.candidateOrigin,
          };
          try {
            validate(scoped);
            await release();
            active = { sessions: next.sessions, options: scoped, release: next.close };
            cleanup = await guards(active.sessions, active.options, report);
          } catch (error) {
            await next.close?.();
            throw error;
          }
        }

        const current = await replay(active.sessions, active.options, node);
        for (const side of node.sides) {
          const page = active.sessions[side];
          if (
            page.frames().some((frame) => {
              const address = URL.parse(frame.url());
              return (
                address &&
                ["http:", "https:"].includes(address.protocol) &&
                address.origin !== new URL(page.url()).origin
              );
            })
          ) {
            append(
              report.deferred,
              `${side} ${current.routes[side]}: frame externo fora da origem autorizada`,
            );
          }
        }

        const known = report.states.some((state) => state.id === current.id);
        if (!node.state && known) {
          continue;
        }
        node.state = current.id;
        node.observation = current.observation;
        if (!known) {
          if (report.states.length - baseline.states >= options.limits.states) {
            report.stopped = "estados";
            report.pending.unshift(node);
            break;
          }

          const landing: ExplorationReport["states"][number] = {
            id: current.id,
            routes: current.routes,
            controls: Object.values(current.controls).reduce(
              (sum, items) => sum + items.length,
              0,
            ),
          };
          report.states.push(landing);
          if (!node.steps.length && node.sides.length === 2) {
            const prefix = join(options.output, `initial-${current.id.slice(0, 16)}`);
            const layout = await options.compareLayout(
              active.sessions.reference,
              active.sessions.candidate,
              prefix,
            );
            landing.evidence = prefix;
            landing.layout = layout;
            for (const issue of layout.issues) {
              append(report.issues, `${node.path}: ${issue}`);
            }
          }
        }

        const menuKey = current.id + JSON.stringify(node.returnTo ?? null);
        let menu = menus.get(menuKey);
        if (!menu) {
          menu = (
            await plan(current.controls, { ...node, done: [] }, active.options, report)
          ).map(({ key, step }) => ({ key, step }));
          menus.set(menuKey, menu);
        }

        const entries = remaining(menu, node, report);
        if (entries.length) {
          node.remaining = entries.length;
          if (!known) {
            await options.onProgress?.({
              ...report,
              pending: [node, ...report.pending],
            });
          }

          const { step, key } = entries[0];
          const targets: Partial<Record<Side, Control>> = {};
          for (const side of node.sides) {
            const endpoint = step[side];
            if (endpoint) {
              targets[side] = current.controls[side]?.find(
                (item) => item.key === endpoint.key,
              );
            }
          }

          options.signal?.throwIfAborted();
          const interrupted = Promise.withResolvers<void>();
          stopAction = interrupted.resolve;
          try {
            await Promise.race([
              exercise(active.sessions, active.options, report, node, step, targets),
              interrupted.promise,
            ]);
          } finally {
            stopAction = undefined;
          }

          options.signal?.throwIfAborted();
          node.done.push(key);
          if (entries.length > 1) {
            node.remaining = entries.length - 1;
            report.pending.push(node);
          }
        }
      } catch (error) {
        if (options.signal?.aborted) {
          report.pending.unshift(node);
          report.stopped = stopped();
          break;
        }

        const reason = failure(error);
        report.blocked.push({ visit: node, reason });
        append(report.issues, `${node.path}: ${reason}`);
      }
      await options.onProgress?.(report);
    }
  } finally {
    clearTimeout(timer);
    options.signal?.removeEventListener("abort", interrupt);
    await release();
  }
  report.complete =
    !!report.states.length &&
    !report.pending.length &&
    !report.blocked.length &&
    !report.network?.length &&
    !report.deferred.length &&
    !report.limitations.length &&
    !report.actions.some(
      (action) => action.outcome !== "compared" && action.outcome !== "redesigned",
    );
  await options.onProgress?.(report);
  return report;
}

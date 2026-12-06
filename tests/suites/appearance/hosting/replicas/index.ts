import { randomBytes } from "node:crypto";
import { editor, seedEditor } from "~/platform/fixtures/catalog";
import { localOrigin } from "~/platform/hosting/local";

import { candidateCatalog, identify, student } from "./candidate";
import { legacyCatalog, legacyPlan } from "./legacy";

type Site = { close(): Promise<void> };

export type ReplicaScenario = "public" | "editor" | "student" | "simulation";

interface Credentials {
  username?: string;
  email?: string;
  password: string;
}

export interface ReplicaPair {
  reference: string;
  candidate: string;
  credentials?: { reference?: Credentials; candidate?: Credentials };
  withoutEquivalent?: { path: string; status: number };
  close: () => Promise<void>;
}

export type ResetReplicas = (
  path: string,
  scenario?: ReplicaScenario,
) => Promise<ReplicaPair>;

type Settings =
  | {
      legacyRoot: string;
      legacyRevision: string;
    }
  | {
      prepared: ResetReplicas;
    };

export async function prepareReplicas(settings: Settings) {
  const source =
    "prepared" in settings ? { reset: settings.prepared } : await disposable(settings);
  const active = new Set<ReplicaPair>();

  async function close() {
    const pairs = [...active];
    active.clear();
    try {
      await closeAll(pairs.map((pair) => pair.close()));
    } finally {
      if ("close" in source) {
        await source.close();
      }
    }
  }

  const reset: ResetReplicas = async (path, scenario) => {
    if (
      !path.startsWith("/") ||
      new URL(path, "http://127.0.0.1").origin !== "http://127.0.0.1"
    ) {
      throw new Error("Informe uma rota relativa à origem da réplica.");
    }

    const pair = await source.reset(path, scenario);

    try {
      const left = replicaOrigin(pair.reference);
      const right = replicaOrigin(pair.candidate);

      if (left === right) {
        throw new Error("A referência e a candidata precisam de origens distintas.");
      }

      active.add(pair);
      return {
        ...pair,
        reference: left,
        candidate: right,
        close: async () => {
          if (active.delete(pair)) {
            await pair.close();
          }
        },
      };
    } catch (error) {
      await pair.close();
      throw error;
    }
  };

  return { reset, close };
}

function replicaOrigin(origin: string) {
  const safe = localOrigin(origin);

  if (["8787", "18660"].includes(new URL(safe).port)) {
    throw new Error(
      "Use réplicas descartáveis, fora da demonstração ou da referência GET.",
    );
  }

  return safe;
}

export async function historicalFeature(origin: string, scenario: ReplicaScenario) {
  const path =
    scenario === "student" ? "/conta" : scenario === "simulation" ? "/simulados" : null;
  if (!path) {
    return;
  }

  const response = await fetch(new URL(path, replicaOrigin(origin)), {
    redirect: "manual",
  });
  await response.body?.cancel();
  if (response.status === 404 || response.status === 410) {
    const home = await fetch(new URL("/", origin), { redirect: "manual" });
    await home.body?.cancel();
    if (!home.ok || !home.headers.get("content-type")?.includes("text/html")) {
      throw new Error(
        `O Início da réplica histórica não devolveu sua página (HTTP ${home.status}).`,
      );
    }

    return { path, status: response.status };
  }

  if (!response.ok) {
    throw new Error(
      `A réplica histórica não confirmou ${path} (HTTP ${response.status}).`,
    );
  }
}

async function disposable(settings: Exclude<Settings, { prepared: ResetReplicas }>) {
  const plan = await legacyPlan(settings.legacyRoot, settings.legacyRevision);

  const catalogs = await pair(candidateCatalog(), legacyCatalog(plan));
  async function reset(_path: string, scenario: ReplicaScenario = "public") {
    const password = randomBytes(20).toString("hex");
    const hosts = await pair(
      catalogs.candidate.open((host) =>
        identify(host, password, scenario === "student"),
      ),
      catalogs.reference.open((host) => seedEditor(host, password)),
    );
    const { reference, candidate, close } = hosts;
    try {
      const staff = { username: editor, password };
      return {
        reference: reference.origin,
        candidate: candidate.origin,
        withoutEquivalent: await historicalFeature(reference.origin, scenario),
        credentials:
          scenario === "editor"
            ? { reference: staff, candidate: staff }
            : scenario === "student"
              ? { candidate: { email: student, password } }
              : undefined,
        close,
      };
    } catch (error) {
      await close();
      throw error;
    }
  }

  return { reset, close: catalogs.close };
}

async function pair<A extends Site, B extends Site>(
  candidate: Promise<A>,
  reference: Promise<B>,
) {
  const close = async () => {
    await closeAll(
      [candidate, reference].map(async (site) => {
        const resource = await site.catch(() => undefined);
        await resource?.close();
      }),
    );
  };

  try {
    const [current, original] = await Promise.all([candidate, reference]);
    return { candidate: current, reference: original, close };
  } catch (error) {
    await close();
    throw error;
  }
}

async function closeAll(releases: Promise<void>[]) {
  const failures = (await Promise.allSettled(releases)).flatMap((result) =>
    result.status === "rejected" ? [result.reason] : [],
  );
  if (failures.length) {
    throw new AggregateError(failures, "Falha ao encerrar as réplicas.");
  }
}

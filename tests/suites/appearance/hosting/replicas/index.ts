import { editor } from "~/platform/fixtures/catalog";
import { localOrigin } from "~/platform/hosting/local";

import { candidateHost, student } from "./candidate";
import { legacyHost, legacyPlan } from "./legacy";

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
  referenceUnavailable?: string;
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
    "prepared" in settings ? settings.prepared : await disposable(settings);
  const active = new Set<ReplicaPair>();

  async function close() {
    const pairs = [...active];
    active.clear();
    await Promise.all(pairs.map((pair) => pair.close()));
  }

  const reset: ResetReplicas = async (path, scenario) => {
    if (
      !path.startsWith("/") ||
      new URL(path, "http://127.0.0.1").origin !== "http://127.0.0.1"
    ) {
      throw new Error("Informe uma rota relativa à origem da réplica.");
    }

    const pair = await source(path, scenario);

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

async function disposable(settings: Exclude<Settings, { prepared: ResetReplicas }>) {
  const plan = await legacyPlan(settings.legacyRoot, settings.legacyRevision);

  return async function reset(_path: string, scenario: ReplicaScenario = "public") {
    const candidate = await candidateHost(scenario === "student");

    try {
      const reference = await legacyHost(plan, candidate.password);
      const staff = { username: editor, password: candidate.password };
      const reason =
        scenario === "student"
          ? "A referência não tem conta de estudante."
          : scenario === "simulation"
            ? "A referência não tem o fluxo de simulados."
            : undefined;
      return {
        reference: reference.origin,
        candidate: candidate.origin,
        referenceUnavailable: reason,
        credentials:
          scenario === "editor"
            ? { reference: staff, candidate: staff }
            : scenario === "student"
              ? { candidate: { email: student, password: candidate.password } }
              : undefined,
        close: async () => {
          await Promise.all([reference.close(), candidate.close()]);
        },
      };
    } catch (error) {
      await candidate.close();
      throw error;
    }
  };
}

import { join, resolve } from "node:path";
import type { ReplicaScenario } from "~/appearance/hosting/replicas";

export type Stage = {
  id: "published" | ReplicaScenario;
  paths: string[];
};

export const environments = [
  { viewport: "desktop", width: 1440, height: 900, motion: "no-preference" },
  { viewport: "desktop", width: 1440, height: 900, motion: "reduce" },
  { viewport: "mobile", width: 390, height: 844, motion: "no-preference" },
  { viewport: "mobile", width: 390, height: 844, motion: "reduce" },
] as const;

export type Environment = (typeof environments)[number];

const catalog = [
  "/",
  "/aulas",
  "/busca",
  "/questoes",
  "/provas",
  "/redacoes",
  "/treinos",
  "/caderno",
  "/sincronizar",
];

const writable: Stage[] = [
  { id: "public", paths: [...catalog, "/aulas/matematica/unidades"] },
  { id: "editor", paths: ["/admin", "/admin/questoes", "/admin/instituicoes"] },
  { id: "student", paths: ["/conta", "/aulas/matematica/unidades"] },
  { id: "simulation", paths: ["/simulados"] },
];

export async function settings(accessRequired: boolean) {
  const root = Bun.env.ATLAS_LEGACY_ROOT;
  const revision = Bun.env.ATLAS_LEGACY_REVISION;
  const output = resolve(Bun.env.ATLAS_TRAVERSAL_OUT || ".atlas/traversal");
  const budget = {
    states: positive(Bun.env.ATLAS_TRAVERSAL_STATES),
    actions: positive(Bun.env.ATLAS_TRAVERSAL_ACTIONS),
    milliseconds: positive(Bun.env.ATLAS_TRAVERSAL_MS),
  };
  const published: Stage = { id: "published", paths: accessRequired ? ["/"] : catalog };
  const before =
    root && revision ? { legacyRoot: root, legacyRevision: revision } : null;
  const stages = [published, ...writable].filter(
    (stage) =>
      !Bun.env.ATLAS_TRAVERSAL_STAGE || stage.id === Bun.env.ATLAS_TRAVERSAL_STAGE,
  );

  if (!stages.length) {
    throw new Error("Etapa de travessia desconhecida.");
  }

  const builds = {
    candidate: await hashFiles([
      "services/frontend/build/index.js",
      "services/frontend/dist/app.css",
      "services/backend/build/index_bg.wasm",
    ]),
    reference: root
      ? await hashFiles([
          join(root, "services/web/build/server/index.js"),
          join(root, "services/api/dist/worker.js"),
        ])
      : undefined,
  };

  return {
    output,
    builds,
    budget,
    stages,
    before,
    resume: Bun.env.ATLAS_TRAVERSAL_RESUME === "1",
    revision: Bun.spawnSync(["git", "rev-parse", "HEAD"], { stderr: "ignore" })
      .stdout.toString()
      .trim(),
  };
}

function positive(value: string | undefined) {
  const amount = value === undefined ? Number.MAX_SAFE_INTEGER : Number(value);

  if (!Number.isSafeInteger(amount) || amount < 1) {
    throw new Error("Limite de travessia inválido.");
  }

  return amount;
}

async function hashFiles(paths: string[]) {
  return Promise.all(
    paths.map(async (path) => {
      const file = Bun.file(path);
      return (await file.exists())
        ? new Bun.CryptoHasher("sha256").update(await file.arrayBuffer()).digest("hex")
        : null;
    }),
  );
}

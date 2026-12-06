import { readdir, realpath, stat } from "node:fs/promises";
import { join } from "node:path";

import {
  convertV4MiniflareOptions,
  Miniflare,
  type V4WorkerOptions,
  Response as WorkerResponse,
} from "miniflare";
import { unstable_splitSqlQuery } from "wrangler";
import { storageHost } from "~/platform/database/worker";
import { seed } from "~/platform/fixtures/catalog";
import { snapshot } from "./snapshot";

type Metadata = {
  compatibility_date?: string;
  compatibility_flags?: string[];
};

const database = "00000000-0000-4000-8000-000000000001";
const bucket = "atlas-replica-media";
const deny = () => new WorkerResponse(null, { status: 403 });

export async function legacyPlan(directory: string, revision: string) {
  if (!/^[a-f0-9]{40}$/u.test(revision)) {
    throw new Error(
      "Informe o SHA completo de 40 caracteres da revisão de referência.",
    );
  }

  const root = await realpath(directory);
  const web = join(root, "services/web/build");
  const server = join(web, "server");
  const client = join(web, "client");
  const api = join(root, "services/api/dist");
  const migrationDir = join(root, "packages/database/data/migrations");

  await checkRevision(root, revision);
  await stat(client);

  const files = ["index.js", ...(await assets(server))];
  const metadata: Metadata = await Bun.file(join(server, "wrangler.json")).json();
  const migrations = await readMigrations(migrationDir);

  if (!(await Bun.file(join(api, "worker.js")).exists())) {
    throw new Error(
      "O checkout de referência precisa do build da API em dist/worker.js.",
    );
  }

  if (!(await Bun.file(join(server, "index.js")).exists())) {
    throw new Error(
      "O frontend de referência precisa do build em build/server/index.js.",
    );
  }

  const front: V4WorkerOptions = {
    name: "atlas-legacy-web",
    compatibilityDate: metadata.compatibility_date,
    compatibilityFlags: metadata.compatibility_flags,
    modulesRoot: server,
    modules: files.map((file) => ({ type: "ESModule", path: join(server, file) })),
    serviceBindings: { API: "atlas-backend" },
    assets: {
      directory: client,
      binding: "ASSETS",
      routerConfig: {
        has_user_worker: true,
        invoke_user_worker_ahead_of_assets: false,
      },
    },
    outboundService: deny,
  };
  const back: V4WorkerOptions = {
    name: "atlas-backend",
    compatibilityDate: metadata.compatibility_date,
    compatibilityFlags: ["nodejs_compat"],
    modulesRoot: api,
    modules: [{ type: "ESModule", path: join(api, "worker.js") }],
    d1Databases: { DB: database },
    r2Buckets: { R2: bucket, MEDIA: bucket },
    bindings: { R2_BUCKET: bucket },
    outboundService: deny,
  };

  return { front, back, migrations };
}

export function legacyCatalog(plan: Awaited<ReturnType<typeof legacyPlan>>) {
  return snapshot(
    (state) => legacyHost(plan, state),
    async (host) => {
      const db = await host.getD1Database("DB", plan.back.name);
      for (const statements of plan.migrations) {
        await db.batch(statements.map((sql) => db.prepare(sql)));
      }

      await seed(host);
    },
    (state) => storageHost(state, plan.back),
  );
}

async function legacyHost(
  { front, back }: Awaited<ReturnType<typeof legacyPlan>>,
  state: string,
) {
  const host = new Miniflare(
    convertV4MiniflareOptions({
      host: "127.0.0.1",
      port: 0,
      resourcePersistencePath: join(state, "v3"),
      workers: [front, back],
    }),
  );

  try {
    await host.ready;
    return host;
  } catch (error) {
    await host.dispose();
    throw error;
  }
}

async function assets(server: string) {
  return Array.fromAsync(new Bun.Glob("assets/**/*.js").scan(server));
}

async function checkRevision(root: string, expected: string) {
  const command = (arg: string) =>
    Bun.spawnSync(["git", "-C", root, "rev-parse", arg], { stderr: "ignore" });
  const checkout = command("--show-toplevel").stdout.toString().trim();

  if (checkout === root && command("HEAD").stdout.toString().trim() !== expected) {
    throw new Error("O HEAD do checkout de referência diverge do SHA informado.");
  }
}

async function readMigrations(path: string) {
  const names = (await readdir(path)).filter((name) => name.endsWith(".sql")).sort();

  if (!names.length) {
    throw new Error("O checkout de referência está sem as migrações do D1.");
  }

  return Promise.all(
    names.map(async (name) =>
      unstable_splitSqlQuery(await Bun.file(join(path, name)).text()),
    ),
  );
}

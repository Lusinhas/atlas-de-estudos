import { expect, test } from "bun:test";
import type { Miniflare } from "miniflare";
import { Access } from "~/appearance/parity/session/access";
import { read } from "~/appearance/parity/session/read";
import {
  candidateOnly,
  coverage,
  failures,
  outcome,
} from "~/appearance/parity/traversal/report";
import { storageHost } from "~/platform/database/worker";
import { historicalFeature, prepareReplicas } from ".";
import { snapshot } from "./snapshot";

test("distingue rota histórica ausente, erro de origem e exploração parcial", async () => {
  const host = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      const path = new URL(request.url).pathname;
      return new Response(null, {
        status: path === "/" || path === "/conta" ? 200 : 404,
        headers: { "Content-Type": "text/html" },
      });
    },
  });

  try {
    const origin = host.url.origin;
    expect(await historicalFeature(origin, "student")).toBeUndefined();
    const withoutEquivalent = await historicalFeature(origin, "simulation");
    expect(withoutEquivalent).toEqual({ path: "/simulados", status: 404 });
    const report = candidateOnly(["/simulados"], "sem equivalente no site antigo");
    report.states.push({
      id: "inicial",
      controls: 1,
      routes: { candidate: "/simulados" },
    });
    const entry = {
      viewport: "desktop",
      motion: "reduce",
      stage: "simulation",
      report,
    };
    expect(failures(entry)).toBe(true);
    expect(failures({ ...entry, withoutEquivalent })).toBe(true);
    report.pending.length = 0;
    expect(failures({ ...entry, withoutEquivalent })).toBe(false);
    expect(coverage([{ ...entry, withoutEquivalent }], 1, true)).toEqual({
      checksPassed: true,
      complete: false,
      comparedSegments: 0,
    });
    expect(coverage([{ ...entry, withoutEquivalent }], 1, false).checksPassed).toBe(
      false,
    );
    expect(outcome({ ...entry, withoutEquivalent })).toBe(
      "sem equivalente no site antigo",
    );
    expect(failures({ ...entry, withoutEquivalent, error: "Falha no Worker." })).toBe(
      true,
    );
    report.issues.push("A candidata não abriu a página.");
    expect(failures({ ...entry, withoutEquivalent })).toBe(true);
    host.reload({ fetch: () => new Response(null, { status: 404 }) });
    await expect(historicalFeature(origin, "simulation")).rejects.toThrow("Início");
    host.reload({ fetch: () => new Response(null, { status: 503 }) });
    await expect(historicalFeature(origin, "simulation")).rejects.toThrow("HTTP 503");
  } finally {
    await host.stop(true);
  }
});

test("cada reset mantém o par anterior isolado até seu descarte", async () => {
  let port = 21999;
  const closed: string[] = [];
  const replicas = await prepareReplicas({
    prepared: async (path) => {
      const reference = `http://127.0.0.1:${++port}`;
      const candidate = `http://127.0.0.1:${++port}`;
      return {
        reference,
        candidate,
        close: async () => {
          closed.push(path);
        },
      };
    },
  });
  const first = await replicas.reset("/aulas");
  const second = await replicas.reset("/admin", "editor");
  expect(first.reference).not.toBe(second.reference);
  expect(closed).toEqual([]);

  await first.close();
  expect(closed).toEqual(["/aulas"]);

  await replicas.close();
  await second.close();
  expect(closed).toEqual(["/aulas", "/admin"]);
});

test("origens públicas, compartilhadas e pares iguais são recusados", async () => {
  for (const reference of [
    "https://example.invalid",
    "http://127.0.0.1:8787",
    "http://127.0.0.1:18660",
    "http://127.0.0.1:22000",
  ]) {
    let released = false;
    const replicas = await prepareReplicas({
      prepared: async () => ({
        reference,
        candidate: "http://127.0.0.1:22000",
        close: async () => {
          released = true;
        },
      }),
    });
    await expect(replicas.reset("//example.invalid/admin")).rejects.toThrow();
    expect(released).toBe(false);
    await expect(replicas.reset("/admin", "editor")).rejects.toThrow();
    expect(released).toBe(true);
  }
});

test("aguarda o descarte de todas as visitas mesmo se uma falhar", async () => {
  const remaining = Promise.withResolvers<void>();
  let finished = false;
  const replicas = await prepareReplicas({
    prepared: async (path) => ({
      reference: "http://127.0.0.1:22001",
      candidate: "http://127.0.0.1:22002",
      close: async () => {
        if (path === "/aulas") {
          throw new Error("Falha de descarte.");
        }

        await remaining.promise;
        finished = true;
      },
    }),
  });
  await replicas.reset("/aulas");
  await replicas.reset("/provas");
  const closed = replicas.close().catch((error: unknown) => {
    expect(finished).toBe(true);
    return error;
  });
  await Bun.sleep(0);
  remaining.resolve();
  expect(await closed).toBeInstanceOf(AggregateError);
});

test("a sessão de produção só amplia navegações dentro da origem de leitura", () => {
  const origin = "http://127.0.0.1:22001";
  const access = new Access(origin, ["/"], true);
  const fixed = new Access(origin, ["/"]);
  const page = new URL("/aulas/matematica", origin);
  expect(access.resource(page, true, "document")).toBeUndefined();
  expect(access.visit(page)).toBe(true);
  expect(access.resource(page, true, "document")).toBe("document");
  expect(access.visit("https://example.invalid/")).toBe(false);
  expect(access.visit("/api/admin/me")).toBe(false);

  const manifest = new URL("/__manifest", origin);
  manifest.searchParams.set("paths", "/aulas,/aulas/matematica");
  manifest.searchParams.set("version", "0011223344556677");
  expect(access.resource(manifest, false, "fetch")).toBe("json");
  expect(
    access.resource(new URL("/aulas/outra-aula", origin), true, "document"),
  ).toBeUndefined();
  manifest.searchParams.set("paths", "/aulas,/admin");
  expect(access.resource(manifest, false, "fetch")).toBe("json");
  expect(fixed.resource(manifest, false, "fetch")).toBeUndefined();
  manifest.searchParams.set("paths", "/aulas,/api/admin");
  expect(access.resource(manifest, false, "fetch")).toBeUndefined();
});

test("a leitura descoberta restringe formulários e descarta cookies da resposta", async () => {
  const requests: string[] = [];
  const host = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      requests.push(`${request.method} ${request.headers.get("cookie") ?? ""}`);

      if (new URL(request.url).pathname === "/redirect") {
        return Response.redirect("https://example.invalid/");
      }

      return new Response("<h1>Local</h1>", {
        headers: { "set-cookie": "Teste=remover", "content-type": "text/html" },
      });
    },
  });

  try {
    const file = await read(
      new URL(host.url),
      "document",
      () => true,
      undefined,
      undefined,
      true,
    );
    expect(file.headers["content-security-policy"]).toContain("form-action 'self'");
    expect(file.headers["set-cookie"]).toBeUndefined();
    await expect(
      read(new URL("/redirect", host.url), "document", () => true),
    ).rejects.toThrow("Redirecionamento");
    expect(requests).toEqual(["GET ", "GET "]);
  } finally {
    host.stop(true);
  }
});

test("cada visita parte do mesmo acervo e mantém as próprias escritas em D1 e R2", async () => {
  let populations = 0;
  const database = (host: Miniflare) => host.getD1Database("DB", "catalog");
  const media = async (host: Miniflare) => {
    const { MEDIA } = await host.getBindings<{
      MEDIA: {
        get(key: string): Promise<{ text(): Promise<string> } | null>;
        put(key: string, value: string): Promise<unknown>;
      };
    }>("catalog");
    return MEDIA;
  };
  const storage = await snapshot(
    (directory) =>
      storageHost(directory, {
        name: "catalog",
        compatibilityDate: "2025-01-01",
        d1Databases: { DB: "catalog" },
        r2Buckets: { MEDIA: "drawings" },
      }),
    async (host) => {
      populations++;
      const db = await database(host);
      await db.exec(
        "CREATE TABLE lessons (name TEXT); INSERT INTO lessons VALUES ('Escala');",
      );
      await (await media(host)).put("mapa", "original");
    },
  );

  const unchanged = async (host: Miniflare) => {
    const db = await database(host);
    expect(await db.prepare("SELECT name FROM lessons").first("name")).toBe("Escala");
    const bucket = await media(host);
    const image = await bucket.get("mapa");
    expect(await image?.text()).toBe("original");
  };
  try {
    const left = await storage.open(unchanged);
    try {
      const db = await database(left.host);
      await db.prepare("DELETE FROM lessons").run();
      await (await media(left.host)).put("mapa", "editado");
      const right = await storage.open(unchanged);
      await right.close();
    } finally {
      await left.close();
    }

    const resumed = await storage.open(unchanged);
    await resumed.close();
    expect(populations).toBe(1);
  } finally {
    await storage.close();
  }
}, 60000);

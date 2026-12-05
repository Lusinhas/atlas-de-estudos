import { expect, test } from "bun:test";
import { Access } from "~/appearance/parity/session/access";
import { read } from "~/appearance/parity/session/read";
import { prepareReplicas } from ".";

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

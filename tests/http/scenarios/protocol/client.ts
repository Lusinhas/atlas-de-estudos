import assert from "node:assert/strict";

export type Client = ReturnType<typeof client>;

export function client(origin: string) {
  return (path: string, init?: RequestInit) =>
    fetch(origin + path, {
      ...init,
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
    });
}

export async function json<T>(response: Response, status = 200): Promise<T> {
  const body = await response.text();
  assert.equal(response.status, status, `${response.url}\n${body}`);
  assert.match(response.headers.get("content-type") ?? "", /application\/json/);

  return JSON.parse(body) as T;
}

export async function error(response: Response, status: number) {
  const body = await json<{ error: { code: string; requestId: string } }>(
    response,
    status,
  );
  assert.equal(body.error.requestId, response.headers.get("x-request-id"));
  assert.ok(body.error.code);
}

export async function transport(api: Client) {
  const response = await api("/api/health");
  const health = await json<{ status: string; services: unknown }>(response);

  assert.ok(response.headers.get("x-request-id"));
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(health.status, "ok");
  assert.deepEqual(health.services, { database: "up", storage: "configured" });

  const head = await api("/api/health", { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), "");

  const wrongMethod = await api("/api/health", { method: "POST" });
  await error(wrongMethod, 405);
  const allow = wrongMethod.headers.get("allow");
  const allowed = allow?.split(",").map((part) => part.trim());
  assert.ok(allowed?.includes("GET"));
  assert.ok(allowed?.includes("HEAD"));
  await error(await api("/api/lessons/"), 404);
  await error(await api("/api/saude"), 404);
  await error(await api("/api/rota-de-teste-inexistente"), 404);
}

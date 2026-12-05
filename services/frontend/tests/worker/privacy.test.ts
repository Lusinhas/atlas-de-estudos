import { expect, test } from "bun:test";
import { pageApi } from "~/application/server/subrequest";
import { WorkerRuntime } from "~/application/worker";

test("o SSR encaminha apenas os cookies editoriais e só para o painel", async () => {
  const session = crypto.randomUUID();
  const csrf = crypto.randomUUID();
  const extra = crypto.randomUUID();
  const cookies: (string | null)[] = [];
  const binding = {
    async fetch(request: Request) {
      cookies.push(request.headers.get("cookie"));

      return new Response();
    },
  };
  const request = new Request("https://atlas.example/admin", {
    headers: {
      cookie: `other=${extra}; atlas_admin_session=${session}; atlas_admin_csrf=${csrf}`,
    },
  });
  const api = pageApi(request, new WorkerRuntime({ API: binding, ASSETS: binding }));

  await api("/api/catalog");
  await api("/api/admin/me");
  expect(cookies).toEqual([
    null,
    `atlas_admin_session=${session}; atlas_admin_csrf=${csrf}`,
  ]);
});

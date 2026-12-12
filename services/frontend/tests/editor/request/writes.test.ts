import { expect, spyOn, test } from "bun:test";
import { request } from "~/features/editor/session/request";

test("a escrita editorial usa a sessão local e recusa redirecionamentos", async () => {
  const transfer = spyOn(globalThis, "fetch").mockResolvedValue(Response.json({}));

  try {
    await request("lessons", "POST", crypto.randomUUID(), { title: "Rascunho" });
    const [url, options] = transfer.mock.calls[0];
    expect(url).toBe("/api/admin/lessons");
    expect(options).toMatchObject({
      credentials: "same-origin",
      mode: "same-origin",
      redirect: "error",
      referrerPolicy: "no-referrer",
      cache: "no-store",
    });
    expect(new Headers(options?.headers).has("X-CSRF-Token")).toBe(true);
  } finally {
    transfer.mockRestore();
  }
});

test("falhas de acesso editorial sem JSON preservam o status e o aviso em português", async () => {
  const transfer = spyOn(globalThis, "fetch").mockResolvedValue(
    new Response("Bad Gateway", { status: 502 }),
  );

  try {
    await expect(request("export/plan", "GET", "mock")).rejects.toMatchObject({
      status: 502,
      message: "Não foi possível concluir a ação.",
    });
  } finally {
    transfer.mockRestore();
  }
});

import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { apiFetch } from "../src";

afterEach(() => mock.restore());

test("preserva corpo, credenciais e estado da requisição canônica", async () => {
  const response = new Response("payload", {
    status: 206,
    headers: { ETag: '"tag"' },
  });
  const send = spyOn(globalThis, "fetch").mockResolvedValue(response);
  const signal = new AbortController().signal;
  const options = {
    body: JSON.stringify({
      vaultId: "private",
      deviceId: "local",
      records: [],
    }),
    headers: new Headers({ Authorization: "Bearer private" }),
    method: "POST",
    signal,
    redirect: "error",
  } satisfies RequestInit;

  const result = await apiFetch("/api/sincronizacao/enviar?cofreId=private", options);

  expect(send).toHaveBeenCalledWith("/api/sync/push?vaultId=private", {
    ...options,
    mode: "same-origin",
  });
  expect(result).toBe(response);
});

test("preserva FormData, credenciais e resposta binária do editor", async () => {
  const response = new Response(new Uint8Array([1, 2, 3]), { status: 201 });
  const send = spyOn(globalThis, "fetch").mockResolvedValue(response);
  const archive = new FormData();
  archive.set("file", new Blob(["volume"]), "edicoes.tar.gz");
  const options = {
    method: "POST",
    credentials: "same-origin",
    body: archive,
  } satisfies RequestInit;

  expect(await apiFetch("/api/admin/import", options)).toBe(response);
  expect(send).toHaveBeenCalledWith("/api/admin/import", {
    ...options,
    mode: "same-origin",
  });
});

test("recusa uma requisição cancelada antes de acessar a rede", async () => {
  const send = spyOn(globalThis, "fetch").mockResolvedValue(new Response());
  const request = new AbortController();
  const reason = new Error("Navegação cancelada.");
  request.abort(reason);

  await expect(apiFetch("/api/lessons", { signal: request.signal })).rejects.toBe(
    reason,
  );
  expect(send).not.toHaveBeenCalled();
});

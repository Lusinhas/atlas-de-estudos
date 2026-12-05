import { expect, spyOn, test } from "bun:test";
import { VaultClient } from "~/features/vault/account/client";
import { createPhrase, derive } from "~/features/vault/identity";

test("o vínculo envia só o token derivado, sem cookies ou redirecionamentos", async () => {
  const phrase = await createPhrase();
  const identity = await derive(phrase);
  const transfer = spyOn(globalThis, "fetch").mockResolvedValue(Response.json({}));

  try {
    await new VaultClient(identity).current();
    const [url, options] = transfer.mock.calls[0];
    expect(String(url)).toBe(`/api/vaults/me?vaultId=${identity.vaultId}`);
    expect(options).toMatchObject({
      mode: "same-origin",
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
      cache: "no-store",
    });
    expect(new Headers(options?.headers).get("Authorization")).toBe(
      `Bearer ${identity.token}`,
    );
    expect(JSON.stringify([url, options])).not.toContain(phrase);
  } finally {
    transfer.mockRestore();
  }
});

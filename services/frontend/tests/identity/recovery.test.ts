import { expect, spyOn, test } from "bun:test";
import { RecoveryChallenge } from "~/features/identity/recovery/challenge";

test("a recuperação rejeita método desconhecido ou passkey sem desafio", async () => {
  const token = crypto.randomUUID();
  const signal = new AbortController().signal;
  const fetch = spyOn(globalThis, "fetch");

  try {
    for (const value of [null, {}, { method: "outro" }, { method: "passkey" }]) {
      fetch.mockResolvedValueOnce(Response.json(value));
      await expect(RecoveryChallenge.open(token, signal)).rejects.toThrow(
        "verificação exigida",
      );
    }

    for (const [path, options] of fetch.mock.calls) {
      expect(path).toBe("/api/student/password/reset/options");
      expect(options).toMatchObject({
        method: "POST",
        body: JSON.stringify({ token }),
        cache: "no-store",
        referrerPolicy: "no-referrer",
        redirect: "error",
        signal,
      });
    }
  } finally {
    fetch.mockRestore();
  }
});

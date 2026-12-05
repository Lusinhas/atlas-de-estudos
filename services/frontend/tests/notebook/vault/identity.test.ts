import { expect, test } from "bun:test";
import { seal, unseal } from "~/features/notebook/vault/exchange/records";
import { createPhrase, decodePhrase, derive } from "~/features/notebook/vault/identity";

const phrase =
  "ATLAS1-000G4-0R40M-30E20-9185G-R38E1-W8124-GK2GA-HC5RR-34D1P-70X3R-FP638";
const alternate =
  "ATLAS2-000G4-0R40M-30E20-9185G-R38E1-W8124-GK2GA-HC5RR-34D1P-70X3R-FGCC6-WT";
const wire = {
  collection: "note",
  recordId: "question:11",
  deviceId: "aparelho-1",
  version: 3,
  updatedAt: "2026-08-01T00:00:00.000Z",
  deletedAt: null,
  iv: "AAAAAAAAAAAAAAAA",
  ciphertext: "MUiWU0ILQ1oh9YISaI9KEJZb3-uf0rfbJZ5JB549UM0Exg",
};

test("as duas frases identificam o mesmo cofre e decifram o mesmo registro", async () => {
  const seed = Uint8Array.from({ length: 32 }, (_, i) => i);

  expect(await createPhrase(seed)).toBe(phrase);

  for (const text of [phrase, alternate]) {
    const identity = await derive(text);

    expect(identity.vaultId).toBe("P46B2HYQ44HQGJ2JZXTDS8A083");
    expect(identity.token).toBe("3Ck0onO3chdBjR78J2Rfh8xR0UlPO6AGuLwTNnd0cp8");
    const entry = await unseal(identity, wire);

    expect(entry.value).toEqual({ body: "Ficha A" });
    const encoded = await seal(identity, entry);

    expect(encoded.ciphertext).not.toBe(wire.ciphertext);
    expect((await unseal(identity, encoded)).value).toEqual(entry.value);
  }
});

test("rejeita soma de verificação inválida e troca de identificador", async () => {
  await expect(decodePhrase(`${phrase.slice(0, -1)}9`)).rejects.toThrow();
  await expect(decodePhrase(`${alternate.slice(0, -1)}X`)).rejects.toThrow();
  await expect(
    unseal(await derive(phrase), { ...wire, recordId: "question:12" }),
  ).rejects.toThrow();
});

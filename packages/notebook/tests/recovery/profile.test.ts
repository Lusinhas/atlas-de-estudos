import { expect, test } from "bun:test";
import { openDB } from "idb";
import {
  attach,
  localDevice,
  recoverRewriteNotebook,
  storedVault,
} from "../../src/local";
import { prepare, recoverConnection, unlock } from "../../src/sync";
import { intercept, stamp } from "../support";
import { recoveryFixture, rewriteNote } from "./fixture";

const phrase =
  "ATLAS2-ZZYFK-XQKY3-PYNSZ-4W7FD-QP6NT-B7WSJ-E6RF0-BVENQ-PJRTX-AX8MP-H0S91-HD";
const device = { id: "device-rewrite", name: "Aparelho anterior", platform: "Linux" };

test("restaura um vínculo ATLAS2 verificando a associação anterior antes de abrir", async () => {
  const { credentials } = await prepare(phrase);
  const { vaultId, authToken } = credentials;
  const { db, source } = await recoveryFixture([
    rewriteNote(vaultId, "Nota vinculada"),
  ]);
  const rewrite = await openDB(source);
  const profile = { vaultId, device, phrase, cursor: "cursor-rewrite" };
  await rewrite.put("meta", profile, "profile");

  intercept((request) => {
    expect(request.method).toBe("GET");
    expect(new URL(request.url).searchParams.get("vaultId")).toBe(vaultId);
    expect(request.headers.get("Authorization")).toBe(`Bearer ${authToken}`);

    return {
      vaultId,
      createdAt: stamp,
      lastSeenAt: stamp,
      lastSyncAt: null,
      deletedAt: null,
      devices: [{ ...device, createdAt: stamp, lastSeenAt: stamp }],
    };
  });

  try {
    await recoverRewriteNotebook(db, source);
    expect(await storedVault(db)).toBeNull();
    await recoverConnection(db, source);

    expect((await unlock(db)).credentials).toEqual(credentials);
    expect(await localDevice(db)).toEqual(device);
    expect((await storedVault(db))?.phrase.startsWith("ATLAS1-")).toBe(true);
    expect(await rewrite.get("meta", "profile")).toEqual(profile);
    expect((await db.get("records", ["note", "note-a"]))?.value).toMatchObject({
      text: "Nota vinculada",
    });
  } finally {
    rewrite.close();
    db.close();
  }
});

test("a recuperação nunca substitui outro vínculo ativo", async () => {
  const { db, source } = await recoveryFixture([]);
  const existing = (await prepare()).credentials.vaultId;
  await attach(db, device, existing, "frase existente");

  try {
    await expect(recoverConnection(db, source)).rejects.toThrow(
      "Desconecte o cofre ativo",
    );
    expect((await storedVault(db))?.vaultId).toBe(existing);
  } finally {
    db.close();
  }
});

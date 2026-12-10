import { expect, test } from "bun:test";

import { fixture } from "~/platform/hosting";
import { exportArchive, importVolume } from "./archive";
import { fixtureTotals, inventory, verify } from "./index";
import { comparePublicMaterial, planPath, Session } from "./session";

test("recupera o acervo editorial e a mídia em D1 e R2 novos", async () => {
  const source = await fixture();

  try {
    const target = await fixture(0, false);

    try {
      expect(source.origin).not.toBe(target.origin);
      const origin = await new Session(source.origin).login(source.password);
      const destination = await new Session(target.origin).login(target.password);
      const archive = await exportArchive(origin);
      const expected = await inventory(archive, origin);

      expect(expected.totals).toEqual(fixtureTotals);
      expect(Object.keys(expected.media)).toEqual(["media/medidas/escala.svg"]);
      await rejectInvalidVolumes(origin, destination, archive);

      const last = archive.volumes.at(-1);
      expect(last?.section).toBe("training_items");

      for (const volume of archive.volumes.slice(0, -1)) {
        await importVolume(destination, volume, archive.plan.revision);
      }

      const incomplete = await inventory(await exportArchive(destination), destination);
      expect(() => verify(expected, incomplete)).toThrow("totals/training_items");

      if (!last) {
        throw new Error("A exportação local não contém o volume final.");
      }

      await importVolume(destination, last, archive.plan.revision);
      verify(expected, await inventory(await exportArchive(destination), destination));
      await comparePublicMaterial(origin, destination);
      await corruptMedia(target);
      const corrupted = await inventory(await exportArchive(destination), destination);
      expect(() => verify(expected, corrupted)).toThrow(
        "media/media/medidas/escala.svg",
      );
    } finally {
      await target.close();
    }
  } finally {
    await source.close();
  }
}, 60_000);

async function rejectInvalidVolumes(
  origin: Session,
  destination: Session,
  archive: Awaited<ReturnType<typeof exportArchive>>,
) {
  const first = archive.volumes[0];
  const guest = new Session(destination.origin);

  expect((await new Session(origin.origin).request(planPath)).status).toBe(401);
  expect((await new Session(origin.origin).request(first.url)).status).toBe(401);
  expect((await guest.upload(first.filename, first.file)).status).toBe(401);
  expect((await destination.request("/api/assets/medidas/escala.svg")).status).toBe(
    404,
  );

  const broken = new Blob([(await first.file.arrayBuffer()).slice(0, 8)]);
  expect((await destination.upload(first.filename, broken)).status).toBe(400);
  await rejectEarlyStages(destination, archive);
  expect((await exportArchive(destination)).plan.totals).toEqual({});
}

async function rejectEarlyStages(
  destination: Session,
  archive: Awaited<ReturnType<typeof exportArchive>>,
) {
  const modules = archive.volumes.find((volume) => volume.section === "modules");

  if (!modules) {
    throw new Error("A exportação local não contém o volume de etapas.");
  }

  const response = await destination.upload(modules.filename, modules.file);

  expect(response.status).toBe(409);
  expect(await response.json()).toMatchObject({
    error: {
      code: "PACKAGE_CONFLICT",
      message: expect.stringContaining("etapas que dependem de disciplinas"),
    },
  });
}

async function corruptMedia(target: Awaited<ReturnType<typeof fixture>>) {
  const db = await target.host.getD1Database("DB", "atlas-backend");
  const asset = await db
    .prepare("SELECT object_key, bytes FROM assets WHERE key=?")
    .bind("medidas/escala.svg")
    .first<{ object_key: string; bytes: number }>();

  if (!asset?.object_key) {
    throw new Error("A mídia restaurada precisa ter um objeto próprio no bucket novo.");
  }

  const { MEDIA } = await target.host.getBindings<{
    MEDIA: { put(key: string, bytes: Uint8Array): Promise<unknown> };
  }>("atlas-backend");
  await MEDIA.put(asset.object_key, new Uint8Array(asset.bytes));
}

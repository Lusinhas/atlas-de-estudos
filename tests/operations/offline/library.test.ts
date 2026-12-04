import "fake-indexeddb/auto";
import { expect, test } from "bun:test";
import {
  listOffline,
  loadImage,
  loadPacket,
  removeOffline,
  savePacket,
} from "../../../services/web/src/data/offline/storage";
import { plan } from "./packet";

test("a aula, as cinco questões e a figura sobrevivem a uma atualização incompleta", async () => {
  const first = plan();
  const image = first.assets[0];

  if (!image) {
    throw new Error("Figura de teste ausente.");
  }

  const existing = new Blob(["abc"], { type: image.mime });
  await savePacket(first, new Map([[image.id, existing]]));

  try {
    const repeated = { ...first, title: "Edição incompleta" };
    await expect(savePacket(repeated, new Map())).rejects.toThrow(/incompleto/);
    expect((await listOffline()).find((item) => item.id === first.id)?.title).toBe(
      first.title,
    );
    expect((await loadPacket(first.id))?.questions).toHaveLength(5);
    expect(await (await loadImage(first.id, image.id))?.text()).toBe("abc");

    const next = { ...image, id: crypto.randomUUID() };
    await savePacket({ ...first, assets: [next] }, new Map([[next.id, existing]]));
    expect(await loadImage(first.id, image.id)).toBeUndefined();
    expect((await loadImage(first.id, next.id))?.size).toBe(3);
  } finally {
    await removeOffline(first.id);
  }

  expect(await loadPacket(first.id)).toBeUndefined();
  expect((await listOffline()).some((item) => item.id === first.id)).toBe(false);
});

test("a biblioteca mantém o conjunto anterior quando o navegador recusa gravar os dados", async () => {
  const first = plan();
  const previous = { ...first, assets: [] };
  await savePacket(previous, new Map());

  try {
    const invalid = { ...previous, packet: { ...previous.packet, extra: () => 1 } };
    await expect(savePacket(invalid, new Map())).rejects.toThrow();
    expect(await loadPacket(first.id)).toEqual(first.packet);
  } finally {
    await removeOffline(first.id);
  }
});

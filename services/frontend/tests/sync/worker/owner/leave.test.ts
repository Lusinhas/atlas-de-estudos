import { expect, test } from "bun:test";
import { readOwner, settle, writeOwner } from "~/features/sync/owner";
import {
  dropped,
  marks,
  prepare,
  storage,
  stores,
  unregister,
  visitor,
} from "./fixture";

prepare();

test("a saída da conta tira o leitor e as leituras guardadas pelas contas", async () => {
  writeOwner("ana");
  storage.setItem("atlas-download-removed:geo:student:ana", "1");
  storage.setItem("atlas-download-removed:geo", "1");
  await settle("", false);

  expect(readOwner()).toBe("");
  expect([...marks.keys()].sort()).toEqual([
    "atlas-download-removed:geo",
    "atlas-offline-owner",
  ]);
  expect(unregister).toHaveBeenCalledTimes(1);
  expect(dropped.mock.calls.map(([name]) => name).sort()).toEqual([
    "atlas-reader-independent-v1",
    "atlas-reader-public-v2",
  ]);
  expect(await stores()).toEqual([visitor]);
});

test("a limpeza interrompida pela navegação fica marcada até terminar", async () => {
  let finish = () => {};
  unregister.mockImplementationOnce(
    () => new Promise((resolve) => (finish = () => resolve(true))),
  );
  writeOwner("ana");
  const leaving = settle("", false);

  expect(readOwner()).toBe("");
  expect(marks.get("atlas-offline-purge")).toBe("1");

  await Bun.sleep(0);
  finish();
  await leaving;

  expect(marks.has("atlas-offline-purge")).toBe(false);
});

test("a página seguinte refaz a limpeza que a navegação interrompeu", async () => {
  writeOwner("");
  storage.setItem("atlas-offline-purge", "1");
  await settle("", false);

  expect(unregister).toHaveBeenCalledTimes(1);
  expect(dropped).toHaveBeenCalledWith("atlas-reader-public-v2");
  expect(marks.has("atlas-offline-purge")).toBe(false);
});

test("outra conta no aparelho troca o dono e apaga as leituras da anterior", async () => {
  writeOwner("ana");
  await settle("bia", false);

  expect(readOwner()).toBe("bia");
  expect(unregister).toHaveBeenCalledTimes(1);
  expect(await stores()).toEqual([visitor, `${visitor}:student:bia`]);
});

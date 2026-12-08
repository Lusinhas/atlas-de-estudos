import { afterEach, beforeEach, expect, test } from "bun:test";
import { followRecords } from "~/features/notebook/local";
import { setStatus } from "~/features/notebook/sync";

const root = { dataset: {} as Record<string, string | undefined> };

beforeEach(() => {
  Object.assign(globalThis, {
    window: new EventTarget(),
    document: { documentElement: root },
  });
});

afterEach(() => {
  setStatus({ phase: "waiting", live: false, lastSyncAt: undefined });
  root.dataset.student = undefined;
  Reflect.deleteProperty(globalThis, "window");
  Reflect.deleteProperty(globalThis, "document");
});

test("com conta, a leitura espera a primeira troca e acompanha cada mudança", async () => {
  root.dataset.student = "ana";
  const seen: number[] = [];
  let reads = 0;
  const stop = followRecords(
    async () => ++reads,
    (value) => seen.push(value),
  );

  await Bun.sleep(10);
  expect(seen).toEqual([]);

  setStatus({ phase: "synced", lastSyncAt: "2026-12-08T10:00:00Z" });
  await until(() => seen.length === 1);
  window.dispatchEvent(new Event("atlas-notebook"));
  await until(() => seen.length === 2);
  stop();
  window.dispatchEvent(new Event("atlas-notebook"));
  await Bun.sleep(10);

  expect(seen).toEqual([1, 2]);
});

test("uma troca que falha também libera a leitura do que está no aparelho", async () => {
  root.dataset.student = "ana";
  const seen: string[] = [];
  const stop = followRecords(
    async () => "local",
    (value) => seen.push(value),
  );

  setStatus({ phase: "offline" });
  await until(() => seen.length === 1);
  stop();

  expect(seen).toEqual(["local"]);
});

test("sem conta, a leitura acontece logo", async () => {
  const seen: string[] = [];
  const stop = followRecords(
    async () => "visita",
    (value) => seen.push(value),
  );

  await until(() => seen.length === 1);
  stop();

  expect(seen).toEqual(["visita"]);
});

async function until(check: () => boolean) {
  for (let attempt = 0; attempt < 50 && !check(); attempt += 1) {
    await Bun.sleep(5);
  }

  expect(check()).toBe(true);
}

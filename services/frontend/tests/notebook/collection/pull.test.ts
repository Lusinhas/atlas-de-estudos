import { afterEach, beforeEach, expect, test } from "bun:test";
import { followRecords } from "~/features/sync/local";
import { setStatus } from "~/features/sync/status";

const root = { dataset: {} as Record<string, string | undefined> };
const saved = ["window", "document"].map((name) => [
  name,
  Object.getOwnPropertyDescriptor(globalThis, name),
]) as [string, PropertyDescriptor | undefined][];

beforeEach(() => {
  for (const [name, value] of Object.entries({
    window: new EventTarget(),
    document: { documentElement: root },
  })) {
    Object.defineProperty(globalThis, name, { configurable: true, value });
  }
});

afterEach(() => {
  setStatus({ phase: "waiting", live: false, lastSyncAt: undefined });
  root.dataset.student = undefined;

  for (const [name, original] of saved) {
    if (original) {
      Object.defineProperty(globalThis, name, original);
    } else {
      Reflect.deleteProperty(globalThis, name);
    }
  }
});

test("com conta, a leitura espera a primeira troca e acompanha cada mudança", async () => {
  root.dataset.student = "ana";
  const seen = new Applied<number>();
  let reads = 0;
  const stop = followRecords(async () => ++reads, seen.apply);

  await settled();
  expect(seen.values).toEqual([]);

  setStatus({ phase: "synced", lastSyncAt: "2026-12-08T10:00:00Z" });
  await seen.next();
  window.dispatchEvent(new Event("atlas-notebook"));
  await seen.next();
  stop();
  window.dispatchEvent(new Event("atlas-notebook"));
  await settled();

  expect(seen.values).toEqual([1, 2]);
});

test("uma troca que falha também libera a leitura do que está no aparelho", async () => {
  root.dataset.student = "ana";
  const seen = new Applied<string>();
  const stop = followRecords(async () => "local", seen.apply);

  setStatus({ phase: "offline" });
  await seen.next();
  stop();

  expect(seen.values).toEqual(["local"]);
});

test("sem conta, a leitura acontece logo", async () => {
  const seen = new Applied<string>();
  const stop = followRecords(async () => "visita", seen.apply);

  await seen.next();
  stop();

  expect(seen.values).toEqual(["visita"]);
});

class Applied<T> {
  values: T[] = [];
  private waiting: (() => void)[] = [];

  apply = (value: T) => {
    this.values.push(value);
    this.waiting.splice(0).forEach((resolve) => {
      resolve();
    });
  };

  next() {
    return new Promise<void>((resolve) => this.waiting.push(resolve));
  }
}

async function settled() {
  for (let turn = 0; turn < 10; turn += 1) {
    await Promise.resolve();
  }
}

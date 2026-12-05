import "fake-indexeddb/auto";
import { afterEach, spyOn } from "bun:test";
import { database } from "../../../src/app/client/local/storage";
import { refresh } from "../../../src/app/client/updates/refresh";

export const date = Date.UTC(2026, 1, 6, 10);
export const day = 86_400_000;

export function entropy(...numbers: number[]) {
  const original = crypto.getRandomValues.bind(crypto);
  const spy = spyOn(crypto, "getRandomValues").mockImplementation(
    <T extends ArrayBufferView | null>(array: T): T => {
      if (array instanceof Uint32Array && array.length === 1) {
        array[0] = numbers.length > 1 ? (numbers.shift() ?? 0) : (numbers[0] ?? 0);

        return array;
      }

      return original(array);
    },
  );

  return spy;
}

export function studyScope() {
  const restore: Array<() => void> = [];
  afterEach(async () => {
    for (const dispose of restore.splice(0)) {
      dispose();
    }

    const db = await database();
    const tx = db.transaction("records", "readwrite");

    for (const key of await tx.store.getAllKeys()) {
      if (
        key[0] === "progress" ||
        (key[0] === "setting" &&
          /^(?:cycle:|prior:|review:|review-attempt:|review-session$|seen:|surprise[:-])/.test(
            key[1],
          ))
      ) {
        await tx.store.delete(key);
      }
    }

    await tx.done;
    await refresh();
  });

  return {
    random(...numbers: number[]) {
      const spy = entropy(...numbers);
      restore.push(() => spy.mockRestore());

      return spy;
    },

    clock() {
      let time = date;
      const spy = spyOn(Date, "now").mockImplementation(() => time);
      restore.push(() => spy.mockRestore());

      return (delta: number) => {
        time = date + delta;
      };
    },
  };
}

import { expect, test } from "bun:test";
import {
  begin,
  clock,
  type Item,
  move,
} from "~/features/practice/simulation/session/state";

import { persist, restore } from "~/features/practice/simulation/session/storage";

const items: Item[] = ["um", "dois"].map((id, i) => ({
  id,
  revision: "inicial",
  number: i + 1,
  board: "Atlas",
  year: 2030,
  subject: "Geografia",
}));
test("returning to a question adds each visit to its elapsed time", () => {
  const started = begin(items, 3, 2, 10_000);
  const second = move(started, 1, 13_000);
  const first = move(second, 0, 15_000);
  const ended = move(first, 0, 21_000);

  expect(ended.elapsed).toEqual({ um: 9_000, dois: 2_000 });
  expect(ended.requested).toBe(3);
});
test("expiry caps the timer even if the browser resumes late", () => {
  const started = begin(items, 2, 1, 1_000);
  const ended = move(started, 0, 300_000);

  expect(ended.elapsed.um).toBe(60_000);
  expect(clock(59_200)).toBe("01:00");
  expect(clock(-1)).toBe("00:00");
});

test("each notebook restores only its own simulation in the same tab", () => {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => {
      values.delete(key);
    },
  };
  const session = begin(items, 2, 10, 1_000);
  session.choices.um = "B";

  persist("primeiro", session, storage);

  expect(restore("segundo", storage)).toBeNull();
  persist("segundo", null, storage);

  expect(restore("primeiro", storage)?.choices).toEqual({ um: "B" });
  persist("primeiro", null, storage);

  expect(restore("primeiro", storage)).toBeNull();
});

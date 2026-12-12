import { afterAll, beforeAll } from "bun:test";
import "fake-indexeddb/auto";
import { writeOwner } from "~/features/sync/owner";

export const globals = ["window", "document"] as const;
export const saved = globals.map((name) =>
  Object.getOwnPropertyDescriptor(globalThis, name),
);
export const root = { dataset: {} as Record<string, string | undefined> };

export function sign(student?: string) {
  root.dataset.student = student;
  writeOwner(student ?? "");
}

export function prepare() {
  beforeAll(() => {
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: new EventTarget(),
    });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: { documentElement: root },
    });
  });

  afterAll(() => {
    globals.forEach((name, index) => {
      const original = saved[index];

      if (original) {
        Object.defineProperty(globalThis, name, original);
      } else {
        Reflect.deleteProperty(globalThis, name);
      }
    });
  });
}

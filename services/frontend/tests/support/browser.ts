import { IDBFactory } from "fake-indexeddb";
import { writeOwner } from "~/features/notebook/owner";
import { database } from "~/features/notebook/profile";

const globals = ["window", "document", "indexedDB"] as const;

export class Browser {
  private readonly saved = globals.map((name) =>
    Object.getOwnPropertyDescriptor(globalThis, name),
  );

  constructor(readonly student: string) {}

  install() {
    const root = { dataset: { student: this.student } };
    const values = {
      window: new EventTarget(),
      document: { documentElement: root },
      indexedDB: new IDBFactory(),
    };

    for (const [name, value] of Object.entries(values)) {
      Object.defineProperty(globalThis, name, { configurable: true, value });
    }

    writeOwner(this.student);
  }

  async restore() {
    writeOwner("");
    await database().catch(() => undefined);

    globals.forEach((name, index) => {
      const original = this.saved[index];

      if (original) {
        Object.defineProperty(globalThis, name, original);
      } else {
        Reflect.deleteProperty(globalThis, name);
      }
    });
  }
}

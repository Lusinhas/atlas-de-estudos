import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { signOut } from "~/features/identity/access/signout";

const names = ["location", "localStorage", "BroadcastChannel"] as const;
const saved = names.map((name) => Object.getOwnPropertyDescriptor(globalThis, name));
const visits: string[] = [];
const stored = new Map<string, string>();
const posted: unknown[] = [];

beforeEach(() => {
  const values = {
    location: {
      replace: (path: string) => visits.push(`replace ${path}`),
      assign: (path: string) => visits.push(`assign ${path}`),
    },
    localStorage: { setItem: (key: string, value: string) => stored.set(key, value) },
    BroadcastChannel: class {
      postMessage(message: unknown) {
        posted.push(message);
      }
    },
  };

  for (const [name, value] of Object.entries(values)) {
    Object.defineProperty(globalThis, name, { configurable: true, value });
  }
});

afterEach(() => {
  visits.length = 0;
  stored.clear();
  names.forEach((name, index) => {
    const original = saved[index];

    if (original) {
      Object.defineProperty(globalThis, name, original);
    } else {
      Reflect.deleteProperty(globalThis, name);
    }
  });
});

test("sair avisa as outras abas antes de levar à página de destino", async () => {
  const remote = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json({ ok: true }),
  );

  try {
    await signOut(link());

    expect(stored.has("atlas-student-session")).toBe(true);
    expect(visits).toEqual(["replace /"]);
  } finally {
    remote.mockRestore();
  }
});

test("sem resposta do servidor, sair segue o link sem avisar as abas", async () => {
  const remote = spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("offline"));

  try {
    await signOut(link());

    expect(stored.size).toBe(0);
    expect(visits).toEqual(["assign /conta/sair"]);
  } finally {
    remote.mockRestore();
  }
});

function link() {
  return {
    href: "/conta/sair",
    dataset: { signout: "/" },
    setAttribute: () => undefined,
  } as unknown as HTMLAnchorElement;
}

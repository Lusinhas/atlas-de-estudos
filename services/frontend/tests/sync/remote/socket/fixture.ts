import { afterEach, beforeEach, jest } from "bun:test";

export class FakeSocket {
  static opened: FakeSocket[] = [];

  onopen?: () => void;
  onmessage?: (event: { data: unknown }) => void;
  onclose?: (event: { code: number }) => void;
  onerror?: () => void;

  constructor(readonly url: URL) {
    FakeSocket.opened.push(this);
  }

  close() {
    this.onclose?.({ code: 1006 });
  }

  send() {
    return undefined;
  }
}

export const globals = ["WebSocket", "document", "location"] as const;
export const saved = globals.map((name) =>
  Object.getOwnPropertyDescriptor(globalThis, name),
);

export async function refuse(socket: FakeSocket) {
  socket.close();
  jest.advanceTimersByTime(30_000);

  for (let turn = 0; turn < 3; turn += 1) {
    await Promise.resolve();
  }
}

export function prepare() {
  beforeEach(() => {
    FakeSocket.opened = [];
    jest.useFakeTimers();
    Object.assign(globalThis, {
      WebSocket: FakeSocket,
      document: { visibilityState: "visible" },
      location: { href: "https://atlas.test/caderno" },
    });
  });

  afterEach(() => {
    jest.useRealTimers();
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

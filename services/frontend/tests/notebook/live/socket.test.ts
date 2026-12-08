import { afterEach, beforeEach, expect, jest, test } from "bun:test";
import { Live, liveAddress } from "~/features/notebook/live/socket";

class FakeSocket {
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

const globals = ["WebSocket", "document", "location"] as const;
const saved = globals.map((name) => Object.getOwnPropertyDescriptor(globalThis, name));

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

async function refuse(socket: FakeSocket) {
  socket.close();
  jest.advanceTimersByTime(30_000);

  for (let turn = 0; turn < 3; turn += 1) {
    await Promise.resolve();
  }
}

test("a conexão em tempo real leva o cliente e a conta esperada no endereço", () => {
  const secure = liveAddress("https://atlas.test/caderno?aba=1", "ana");
  const local = liveAddress("http://127.0.0.1:8787/caderno", "bia");

  expect(secure.origin).toBe("wss://atlas.test");
  expect(secure.pathname).toBe("/api/notebook/live");
  expect(secure.searchParams.get("client")).toMatch(/^[0-9a-f-]{36}$/);
  expect(secure.searchParams.get("student")).toBe("ana");
  expect([...secure.searchParams.keys()]).toEqual(["client", "student"]);
  expect(local.protocol).toBe("ws:");
  expect(local.searchParams.get("student")).toBe("bia");
});

test("a conexão recusada só volta depois de a sessão confirmar a mesma conta", async () => {
  const answers = [true, false];
  const checks: boolean[] = [];
  const verify = async () => {
    const answer = answers[checks.length] ?? false;
    checks.push(answer);
    return answer;
  };
  const live = new Live(
    "ana",
    () => undefined,
    () => undefined,
    verify,
  );

  live.connect();
  expect(FakeSocket.opened[0].url.searchParams.get("student")).toBe("ana");

  await refuse(FakeSocket.opened[0]);
  expect(checks).toEqual([true]);
  expect(FakeSocket.opened).toHaveLength(2);

  await refuse(FakeSocket.opened[1]);
  jest.advanceTimersByTime(60_000);
  expect(checks).toEqual([true, false]);
  expect(FakeSocket.opened).toHaveLength(2);
});

test("parar de novo não repete o aviso quando o próprio aviso pede a parada", () => {
  const reports: boolean[] = [];
  const live = new Live(
    "ana",
    () => undefined,
    (open) => {
      reports.push(open);
      live.stop();
    },
    async () => true,
  );

  live.connect();
  live.stop();
  live.connect();

  expect(reports).toEqual([false]);
  expect(FakeSocket.opened).toHaveLength(1);
});

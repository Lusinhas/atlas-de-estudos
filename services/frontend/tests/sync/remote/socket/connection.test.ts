import { expect, jest, test } from "bun:test";
import { Live, liveAddress } from "~/features/sync/live";
import { FakeSocket, prepare, refuse } from "./fixture";

prepare();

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

import { expect, test } from "bun:test";
import { Live } from "~/features/sync/live";
import { FakeSocket, prepare } from "./fixture";

prepare();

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

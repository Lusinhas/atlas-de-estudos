import { afterEach, expect, jest, test } from "bun:test";
import { requestReader } from "~/features/offline/download/prepare";

class Worker extends EventTarget {
  state = "activated";
  sent: MessagePort[] = [];

  postMessage(_message: unknown, ports: MessagePort[]) {
    this.sent.push(...ports);
  }

  replace() {
    this.state = "redundant";
    this.dispatchEvent(new Event("statechange"));
  }
}

afterEach(() => {
  jest.useRealTimers();
});

test("o pedido termina quando o leitor responde", async () => {
  const worker = new Worker();
  const asked = requestReader(worker as unknown as ServiceWorker, "geo");

  worker.sent[0].postMessage({ ready: true });

  await expect(asked).resolves.toBeUndefined();
});

test("um leitor substituído no meio do download recusa o pedido", async () => {
  const worker = new Worker();
  const asked = requestReader(worker as unknown as ServiceWorker, "geo");

  worker.replace();

  await expect(asked).rejects.toThrow("O leitor foi atualizado");
});

test("sem resposta, o pedido desiste depois da espera", async () => {
  jest.useFakeTimers();
  const worker = new Worker();
  const asked = requestReader(worker as unknown as ServiceWorker, "geo", 30_000);

  jest.advanceTimersByTime(30_000);

  await expect(asked).rejects.toThrow("demorou demais");
});

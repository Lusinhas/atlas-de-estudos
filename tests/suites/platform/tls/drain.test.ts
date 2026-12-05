import { expect, test } from "bun:test";
import { certificate } from "./certificate";
import { listener } from "./listener";

test("o encerramento HTTPS termina de entregar a resposta em andamento", async () => {
  const local = await certificate();
  const received = Promise.withResolvers<void>();
  const finish = Promise.withResolvers<void>();
  const worker = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    async fetch() {
      received.resolve();
      await finish.promise;
      return Response.json({ totp: false, passkeys: [] });
    },
  });

  await using socket = listener(local);
  socket.use(worker.url);

  try {
    const reply = fetch(new URL("/api/student/mfa", socket.origin), {
      tls: { ca: local.cert, rejectUnauthorized: true },
    });
    await Promise.race([received.promise, reply]);
    const drain = socket[Symbol.asyncDispose]();
    finish.resolve();

    const [response] = await Promise.all([reply, drain]);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ totp: false, passkeys: [] });
  } finally {
    finish.resolve();
    await worker.stop();
  }
});

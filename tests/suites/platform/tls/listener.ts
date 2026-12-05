import { CoreHeaders } from "@scripts/node_modules/miniflare";
import type { Certificate } from "./certificate";

export function listener(certificate: Certificate) {
  let upstream: URL | undefined;
  let failures = 0;
  const pending = new Set<Promise<Response>>();
  const socket = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    tls: { cert: certificate.cert, key: certificate.key },
    async fetch(request) {
      const operation = forward(request);
      pending.add(operation);

      try {
        return await operation;
      } catch (error) {
        failures++;
        throw error;
      } finally {
        pending.delete(operation);
      }
    },
  });

  const origin = `https://localhost:${socket.port}`;

  async function forward(request: Request): Promise<Response> {
    const external = new URL(request.url);
    if (!upstream || external.origin !== origin) {
      return new Response(null, { status: 503 });
    }

    const target = new URL(upstream);
    target.pathname = external.pathname;
    target.search = external.search;
    const headers = new Headers(request.headers);
    headers.set(CoreHeaders.ORIGINAL_URL, external.href);
    headers.delete("host");
    const method = request.method;
    const body =
      method === "GET" || method === "HEAD" ? undefined : await request.arrayBuffer();

    return fetch(target, {
      method,
      headers,
      body,
      redirect: "manual",
      decompress: false,
    });
  }

  return {
    origin,
    use(address: URL) {
      if (address.protocol !== "http:" || address.hostname !== "127.0.0.1") {
        throw new Error("O encaminhamento de teste deve terminar em loopback.");
      }

      upstream = address;
    },
    async [Symbol.asyncDispose]() {
      await socket.stop();
      await Promise.allSettled(pending);
      if (failures) {
        throw new Error(
          `${failures} requisições falharam no encaminhamento HTTPS local.`,
        );
      }
    },
  };
}

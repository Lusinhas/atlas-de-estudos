import { credentials } from "~/application/access";
import type { Api } from "~/application/routing";
import type { WorkerRuntime } from "~/application/worker";

export function pageApi(request: Request, runtime: WorkerRuntime): Api {
  const origin = new URL(request.url).origin;

  return (path, init) => {
    const target = new URL(path, origin);

    if (target.origin !== origin || !target.pathname.startsWith("/api/")) {
      throw new TypeError("Endereço de API incompatível.");
    }

    const headers = new Headers(init?.headers);
    headers.delete("cookie");

    const cookie = credentials(target.pathname, request.headers.get("cookie"));

    if (cookie) {
      headers.set("cookie", cookie);
    }

    return runtime.forward("API", new Request(target, { ...init, headers }));
  };
}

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

    if (target.pathname.startsWith("/api/admin/")) {
      const cookies = (request.headers.get("cookie") ?? "")
        .split(";")
        .map((entry) => entry.trim())
        .filter((entry) => /^atlas_admin_(session|csrf)=/.test(entry));

      if (cookies.length) {
        headers.set("cookie", cookies.join("; "));
      }
    }

    return runtime.forward("API", new Request(target, { ...init, headers }));
  };
}

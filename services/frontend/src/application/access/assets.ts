import { pageApi } from "~/application/server/subrequest";
import { unavailable, type WorkerRuntime } from "~/application/worker";
import { authorize, privateRedirect } from "./session";

export async function protectedAsset(
  request: Request,
  runtime: WorkerRuntime,
  serve: (restricted: boolean) => Response | Promise<Response>,
) {
  let stage: "ssr_data" | "ssr_render" = "ssr_data";
  try {
    const url = new URL(request.url);
    const { redirect, student } = await authorize(url, pageApi(request, runtime));
    const restricted = !!student?.accessRequired;

    if (
      url.pathname === "/sw.js" &&
      (redirect || restricted || student?.authenticated)
    ) {
      return new Response(null, {
        status: 403,
        headers: { "cache-control": "private, no-store", vary: "Cookie" },
      });
    }

    if (redirect) {
      return privateRedirect(redirect);
    }

    stage = "ssr_render";
    const original = await serve(restricted);
    const response = new Response(original.body, original);
    response.headers.set("vary", "Cookie");
    response.headers.set("cache-control", "private, no-store");

    return response;
  } catch {
    const requestId = runtime.requestId ?? runtime.failure(stage, 503);
    return unavailable(request.method, "text", requestId);
  }
}

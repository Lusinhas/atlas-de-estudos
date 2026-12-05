import { isbot } from "isbot";
import { renderToReadableStream } from "react-dom/server";
import {
  type EntryContext,
  type RouterContextProvider,
  ServerRouter,
} from "react-router";

import { nonceContext } from "./index";

export default async function handle(
  request: Request,
  status: number,
  headers: Headers,
  router: EntryContext,
  context: RouterContextProvider,
) {
  headers.set("Content-Type", "text/html; charset=utf-8");

  if (request.method === "HEAD") {
    return new Response(null, { status, headers });
  }

  const nonce = context.get(nonceContext);
  const document = <ServerRouter context={router} url={request.url} nonce={nonce} />;

  const stream = await renderToReadableStream(document, {
    nonce,
    signal: request.signal,
    onError() {
      status = 500;
    },
  });

  const userAgent = request.headers.get("User-Agent") ?? "";

  if (isbot(userAgent)) {
    await stream.allReady;
  }

  return new Response(stream, { status, headers });
}

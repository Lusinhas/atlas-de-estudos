import type { Kind } from "./assets";

const accepts: Record<Kind, string> = {
  document: "text/html",
  image: "image/*",
  script: "*/*",
  style: "text/css",
  font: "*/*",
  json: "application/json",
  router: "text/x-script",
};

export type Download = {
  status: number;
  headers: Record<string, string>;
  body: Buffer;
};

export async function read(
  start: URL,
  kind: Kind,
  permitted: (next: URL) => boolean,
  signal?: AbortSignal,
  cookie?: string,
  discovering = false,
) {
  let url = start;
  for (let hop = 0; hop < 5; hop++) {
    const response = await fetch(url, {
      method: "GET",
      credentials: "omit",
      redirect: "manual",
      headers: {
        Accept: accepts[kind],
        "Accept-Language": "pt-BR,pt;q=0.9",
        ...(cookie ? { Cookie: cookie } : {}),
      },
      signal: signal
        ? AbortSignal.any([signal, AbortSignal.timeout(15_000)])
        : AbortSignal.timeout(15_000),
    });
    const location = response.headers.get("location");
    if (response.status < 300 || response.status >= 400 || !location) {
      return download(response, kind, discovering);
    }

    await response.body?.cancel();
    url = new URL(location, url);
    if (cookie || url.origin !== start.origin || !permitted(url)) {
      throw new Error("Redirecionamento fora dos recursos autorizados.");
    }
  }

  throw new Error("Redirecionamentos demais na comparação.");
}

async function download(
  response: Response,
  kind: Kind,
  discovering: boolean,
): Promise<Download> {
  const headers: Record<string, string> = {};
  for (const key of [
    "content-type",
    "content-security-policy",
    "x-content-type-options",
    "access-control-allow-origin",
  ]) {
    const value = response.headers.get(key);
    if (value) {
      headers[key] = value;
    }
  }

  if (kind === "router" && headers["content-type"]?.split(";")[0] !== "text/x-script") {
    throw new Error("O roteador devolveu um tipo de conteúdo inesperado.");
  }

  if (kind === "document") {
    const target = discovering ? "'self'" : "'none'";
    const policy = `connect-src 'self'; form-action ${target}; frame-src ${target}; object-src 'none'`;
    headers["content-security-policy"] = [headers["content-security-policy"], policy]
      .filter(Boolean)
      .join(", ");
    headers["x-dns-prefetch-control"] = "off";
  }

  return {
    status: response.status,
    headers,
    body: Buffer.from(await response.arrayBuffer()),
  };
}

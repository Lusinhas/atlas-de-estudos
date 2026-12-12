type Kind = "document" | "image" | "script" | "style" | "font" | "json";

const accepts: Record<Kind, string> = {
  document: "text/html",
  image: "image/*",
  script: "*/*",
  style: "text/css",
  font: "*/*",
  json: "application/json",
};

const files: [Kind, RegExp][] = [
  ["script", /^\/(?:app\.js|(?:modules|assets)\/[\w.-]+\.js)$/],
  ["style", /^\/(?:styles\/[\w.-]+\.css|math\/katex\.min\.css|assets\/[\w.-]+\.css)$/],
  ["font", /^\/(?:fonts|assets|math\/fonts)\/(?:[\w-]+\/)*[\w.-]+\.woff2?$/],
  [
    "image",
    /^\/(?:atlas\.svg|favicon\.svg|art\/(?:[\w-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|svg))$/,
  ],
];

export function asset(url: URL) {
  if (!url.search) {
    return files.find(([, path]) => path.test(url.pathname))?.[0];
  }
}

export async function read(url: URL, kind: Kind, signal: AbortSignal, cookie?: string) {
  const response = await fetch(url, {
    method: "GET",
    credentials: "omit",
    redirect: "error",
    headers: {
      Accept: accepts[kind],
      "Accept-Language": "pt-BR,pt;q=0.9",
      ...(cookie ? { Cookie: cookie } : {}),
    },
    signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)]),
  });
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

  if (kind === "document") {
    const policy =
      "connect-src 'self'; form-action 'none'; frame-src 'none'; object-src 'none'";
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

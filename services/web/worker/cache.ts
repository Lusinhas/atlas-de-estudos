const catalogs = new Set(["/aulas.data", "/questoes.data"]);

export function catalogCache(request: Request, status: number, headers: Headers) {
  const privateData =
    request.headers.has("Cookie") ||
    request.headers.has("Authorization") ||
    headers.has("Set-Cookie");

  if (privateData) {
    headers.set("Cache-Control", "private, no-store");

    return;
  }

  const url = new URL(request.url);

  if (catalogs.has(url.pathname)) {
    headers.append("Vary", "Cookie, Authorization");
    const reusable = request.method === "GET" && status === 200 && !url.search;
    headers.set(
      "Cache-Control",
      reusable ? "private, max-age=15" : "private, no-store",
    );
  }
}

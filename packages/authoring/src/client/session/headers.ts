const csrfCookie = "atlas_admin_csrf=";

export function editorRequest(request: Request): RequestInit {
  const headers = new Headers();

  for (const name of ["cookie", "origin"]) {
    const value = request.headers.get(name);

    if (value !== null) {
      headers.set(name, value);
    }
  }

  return { headers, signal: request.signal };
}

export function sessionHeaders(options: RequestInit) {
  const headers = new Headers(options.headers);
  const method = (options.method ?? "GET").toUpperCase();

  if (["GET", "HEAD", "OPTIONS"].includes(method)) {
    return headers;
  }

  const cookies = headers.get("cookie") ?? browserCookies();
  const token = cookies
    .split(";")
    .map((pair) => pair.trim())
    .find((pair) => pair.startsWith(csrfCookie))
    ?.slice(csrfCookie.length);

  if (token) {
    headers.set("X-CSRF-Token", token);
  }

  return headers;
}

function browserCookies() {
  return typeof document === "undefined" ? "" : document.cookie;
}

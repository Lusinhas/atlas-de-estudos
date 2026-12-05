export function secure(initial: Headers, nonce: string, url: string) {
  const headers = new Headers(initial);
  const { pathname, protocol } = new URL(url);
  const local = import.meta.env.DEV;
  const privatePage = /^\/(?:admin|caderno|sincronizar)(?:\/|\.|$)/.test(pathname);
  const scripts = local
    ? "'self' 'unsafe-inline' 'unsafe-eval'"
    : `'self' 'nonce-${nonce}'`;

  headers.set(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      `script-src ${scripts}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' https: data: blob:",
      "font-src 'self' data:",
      "form-action 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
      local ? "connect-src 'self' ws: wss:" : "connect-src 'self'",
    ].join("; "),
  );

  headers.set("X-Content-Type-Options", "nosniff");
  headers.set(
    "Referrer-Policy",
    privatePage ? "no-referrer" : "strict-origin-when-cross-origin",
  );
  headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=()",
  );
  headers.set("X-Frame-Options", "DENY");

  if (protocol === "https:") {
    headers.set("Strict-Transport-Security", "max-age=31536000");
  }

  if (privatePage) {
    headers.set("Cache-Control", "private, no-store");
  }

  return headers;
}

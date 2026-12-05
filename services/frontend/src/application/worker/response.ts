export const documentHeaders = {
  "content-type": "text/html; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "cross-origin-embedder-policy": "credentialless",
  "x-frame-options": "DENY",
  "content-security-policy": [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https: data: blob:",
    "font-src 'self'",
    "media-src 'self' blob:",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ].join("; "),
};

export function unavailable(method: string, format: "json" | "html" | "text") {
  const status = 503;
  const message = "Serviço temporariamente indisponível.";
  const headers = new Headers(documentHeaders);
  let body = message;

  if (format === "json") {
    const requestId = crypto.randomUUID();
    headers.set("content-type", "application/json; charset=utf-8");
    headers.set("x-request-id", requestId);
    body = JSON.stringify({ error: { code: "unavailable", message, requestId } });
  } else if (format === "html") {
    body = `<!doctype html><html lang="pt-BR"><title>${message}</title><p>${message}</p></html>`;
  } else {
    headers.set("content-type", "text/plain; charset=utf-8");
  }

  return new Response(method === "HEAD" ? null : body, { status, headers });
}

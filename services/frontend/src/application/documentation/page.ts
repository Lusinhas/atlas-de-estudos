import { documentHeaders, type WorkerRuntime } from "~/application/worker";

const policy = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
  "form-action 'none'",
].join("; ");

const page = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Documentação da API · Atlas de Estudos</title>
  <link rel="icon" href="/favicon.svg">
  <link rel="stylesheet" href="/api/docs/swagger-ui.css">
  <script defer src="/api/docs/swagger-ui-bundle.js"></script>
  <script defer src="/api/docs/viewer.js"></script>
</head>
<body>
  <main id="swagger-ui"></main>
  <noscript>Consulte o <a href="/api/openapi.json">contrato OpenAPI em JSON</a>.</noscript>
</body>
</html>`;

export function documentation(
  request: Request,
  path: string,
  runtime: WorkerRuntime,
  restricted = false,
) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  }

  if (path !== "/api/docs" && path !== "/api/docs/") {
    return runtime.forward("ASSETS", request);
  }

  const html = restricted
    ? page.replace('<html lang="pt-BR">', '<html lang="pt-BR" data-session>')
    : page;

  return new Response(request.method === "HEAD" ? null : html, {
    headers: { ...documentHeaders, "content-security-policy": policy },
  });
}

interface Service {
  fetch(request: Request): Promise<Response>;
}

interface Assets {
  SITE: Service;
  FILES: Service;
}

const types: Record<string, string> = {
  js: "text/javascript",
  html: "text/html; charset=utf-8",
  json: "application/json",
  css: "text/css",
  svg: "image/svg+xml",
  woff2: "font/woff2",
  png: "image/png",
  webp: "image/webp",
  jpg: "image/jpeg",
  ico: "image/x-icon",
};

export default {
  async fetch(request: Request, env: Assets) {
    const path = new URL(request.url).pathname;
    const extension = path.match(/\.([a-z0-9]+)$/)?.[1];
    const mime = extension && types[extension];

    if (!mime || path.startsWith("/api/")) {
      return env.SITE.fetch(request);
    }

    const file = await env.FILES.fetch(request);
    const headers = new Headers(file.headers);
    headers.set("Content-Type", mime);

    return new Response(file.body, { status: file.status, headers });
  },
};

import type { ByteRange } from "./range";

const mediaTypes = new Set([
  "application/pdf",
  "audio/flac",
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/svg+xml",
  "image/webp",
]);

export function reply(
  object: R2Object,
  mime: string,
  status: number,
  body: ReadableStream | null = null,
  range?: ByteRange,
): Response {
  const headers = representationHeaders(object, mime);

  if (range) {
    const end = range.offset + range.length - 1;

    headers.set("Content-Length", String(range.length));
    headers.set("Content-Range", `bytes ${range.offset}-${end}/${object.size}`);
  } else if (status === 416) {
    headers.set("Content-Range", `bytes */${object.size}`);
  }

  if (status >= 400) {
    headers.set("Content-Length", "0");
    headers.set("Cache-Control", "no-store");
  }

  return new Response(body, { status, headers });
}

function representationHeaders(object: R2Object, mime: string): Headers {
  const type = mime.toLowerCase().trim();
  const headers = new Headers({
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=3600",
    "Content-Length": String(object.size),
    "Content-Security-Policy": "default-src 'none'; sandbox",
    "Content-Type": mediaTypes.has(type) ? type : "application/octet-stream",
    ETag: object.httpEtag,
    "Last-Modified": object.uploaded.toUTCString(),
    "X-Content-Type-Options": "nosniff",
  });

  if (!mediaTypes.has(type)) {
    headers.set("Content-Disposition", "attachment");
  }

  return headers;
}

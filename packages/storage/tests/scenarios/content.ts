import assert from "node:assert/strict";
import { AssetStorage } from "../../src";

export async function verifyContent(bucket: R2Bucket) {
  const key = "media/fixture.pdf";
  const metadata = await bucket.put(key, "01234567", {
    httpMetadata: { contentType: "text/html", contentDisposition: "inline" },
    customMetadata: { "Set-Cookie": "private" },
  });
  const storage = new AssetStorage(bucket);
  const request = new Request("https://atlas.test", {
    headers: { cookie: "private", authorization: "private" },
  });
  const content = await storage.read(request, key, "application/pdf");

  assert.ok(content);
  assert.equal(content.status, 200);
  assert.equal(await content.text(), "01234567");
  assert.equal(content.headers.get("content-type"), "application/pdf");
  assert.equal(content.headers.get("content-length"), "8");
  assert.equal(content.headers.get("etag"), metadata.httpEtag);
  assert.equal(content.headers.get("last-modified"), metadata.uploaded.toUTCString());
  assert.equal(content.headers.get("cache-control"), "public, max-age=3600");
  assert.equal(content.headers.get("x-content-type-options"), "nosniff");
  assert.match(content.headers.get("content-security-policy") ?? "", /sandbox/);
  assert.equal(content.headers.get("set-cookie"), null);
  assert.equal(content.headers.get("authorization"), null);
  await verifyHead(storage, key, metadata.httpEtag);
  assert.equal(await storage.read(request, "missing", "image/png"), null);
  assert.equal(await storage.read(request, "../bad", "image/png"), null);
  const post = new Request(request.url, { method: "POST" });
  assert.equal(await storage.read(post, key, "image/png"), null);
}

async function verifyHead(storage: AssetStorage, key: string, etag: string) {
  const head = new Request("https://atlas.test", {
    method: "HEAD",
    headers: { range: "bytes=1-3" },
  });
  const unsafe = await storage.read(head, key, "text/html");

  assert.ok(unsafe);
  assert.equal(unsafe.status, 200);
  assert.equal(unsafe.body, null);
  assert.equal(unsafe.headers.get("content-length"), "8");
  assert.equal(unsafe.headers.get("content-type"), "application/octet-stream");
  assert.equal(unsafe.headers.get("content-disposition"), "attachment");
  const audio = await storage.read(head, key, "audio/flac");
  assert.equal(audio?.headers.get("content-type"), "audio/flac");
  assert.equal(audio?.headers.get("content-disposition"), null);

  for (const method of ["GET", "HEAD"]) {
    const headers = { "if-none-match": `W/${etag}` };
    const request = new Request(head.url, { method, headers });
    const cached = await storage.read(request, key, "application/pdf");

    assert.ok(cached);
    assert.equal(cached.status, 304);
    assert.equal(cached.body, null);
    assert.equal(cached.headers.get("etag"), etag);
  }
}

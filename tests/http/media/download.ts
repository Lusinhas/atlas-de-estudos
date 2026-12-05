import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

import { media } from "../fixtures/index.ts";
import { type Client, error } from "../scenarios/index.ts";

export async function download(api: Client) {
  const route = "/api/assets/media/test-http.svg";
  const expected = await readFile(media, "utf8");
  const download = await api(route);
  assert.equal(download.status, 200);
  assert.match(download.headers.get("content-type") ?? "", /image\/svg\+xml/);
  assert.equal(await download.text(), expected);

  const head = await api(route, { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), "");
  assert.equal(head.headers.get("etag"), download.headers.get("etag"));

  const partial = await api(route, { headers: { range: "bytes=0-3" } });
  assert.equal(partial.status, 206);
  assert.equal(partial.headers.get("content-range"), `bytes 0-3/${expected.length}`);
  assert.equal(await partial.text(), expected.slice(0, 4));
  await error(await api("/api/assets/media/test-private.svg"), 404);
}

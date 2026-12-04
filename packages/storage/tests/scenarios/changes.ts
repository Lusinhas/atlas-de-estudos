import assert from "node:assert/strict";
import { AssetStorage } from "../../src";

export async function verifyChanges(bucket: R2Bucket) {
  const key = "media/replaced.png";
  const original = await bucket.put(key, "original");
  assert.ok(original);
  const storage = new AssetStorage({
    get: bucket.get.bind(bucket),
    async head(name) {
      const previous = await bucket.head(name);
      await bucket.put(name, "new");

      return previous;
    },
  });
  const request = new Request("https://atlas.test", {
    headers: { range: "bytes=4-6", "if-range": original.httpEtag },
  });
  const response = await storage.read(request, key, "image/png");

  assert.ok(response);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-length"), "3");
  assert.equal(response.headers.get("content-range"), null);
  assert.notEqual(response.headers.get("etag"), original.httpEtag);
  assert.equal(await response.text(), "new");
}

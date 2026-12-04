import assert from "node:assert/strict";
import { AssetStorage } from "../../src";

export async function verifyRanges(bucket: R2Bucket) {
  const key = "media/range.pdf";
  const metadata = await bucket.put(key, "01234567");
  assert.ok(metadata);
  const storage = new AssetStorage(bucket);
  const read = (headers: Record<string, string>) =>
    storage.read(
      new Request("https://atlas.test", { headers }),
      key,
      "application/pdf",
    );
  const partial = await read({ range: "bytes=2-4", "if-range": metadata.httpEtag });

  assert.ok(partial);
  assert.equal(partial.status, 206);
  assert.equal(partial.headers.get("content-range"), "bytes 2-4/8");
  assert.equal(partial.headers.get("content-length"), "3");
  assert.equal(await partial.text(), "234");
  const suffix = await read({ range: "bytes=-2" });
  assert.equal(await suffix?.text(), "67");
  const entire = await read({ range: "bytes=2-4", "if-range": '"old"' });
  assert.equal(entire?.status, 200);
  assert.equal(await entire?.text(), "01234567");
  const beyond = await read({ range: "bytes=10-" });
  assert.equal(beyond?.status, 416);
  assert.equal(beyond?.headers.get("content-range"), "bytes */8");
  assert.equal(beyond?.body, null);
  const failed = await read({ range: "bytes=10-", "if-match": '"old"' });
  assert.equal(failed?.status, 412);
  assert.equal(failed?.body, null);
}

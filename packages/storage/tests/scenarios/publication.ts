import assert from "node:assert/strict";
import { NativeBucket } from "@atlas/storage/catalog";

export async function verifyPublication(binding: R2Bucket) {
  const catalog = new NativeBucket("atlas", binding);
  const key = "media/recording.flac";
  const body = new Uint8Array([0, 127, 128, 255]);
  const asset = {
    key,
    bytes: body.length,
    mime: "audio/flac",
    sourcePath: "catalog/lesson.flac",
  };
  const legacy = { ...asset, key: `atlas/${key}` };

  await catalog.put(legacy, body);
  await assert.rejects(catalog.put(asset, body.subarray(0, 2)), /tamanho/);
  assert.equal((await catalog.inventory([asset], true)).get(key), 4);
  assert.equal(await catalog.copy("media/absent.flac", 4), false);
  assert.equal(await catalog.copy(key, 5), false);
  assert.equal(await catalog.size(key), null);

  for (const mode of ["stream", "buffer"] as const) {
    const bucket = new NativeBucket("atlas", binding, mode);
    assert.equal(await bucket.copy(key, 4), true);
    assert.equal((await bucket.inventory([asset])).get(key), 4);
    await verifyCopy(binding, key, body);
  }

  assert.equal(await catalog.size(legacy.key), 4);
}

async function verifyCopy(binding: R2Bucket, key: string, body: Uint8Array) {
  const copy = await binding.get(key);

  assert.ok(copy);
  assert.equal(copy.httpMetadata?.contentType, "audio/flac");
  assert.equal(copy.httpMetadata?.cacheControl, "public, max-age=31536000, immutable");
  assert.equal(copy.customMetadata?.source, "catalog/lesson.flac");
  assert.deepEqual(new Uint8Array(await copy.arrayBuffer()), body);
}

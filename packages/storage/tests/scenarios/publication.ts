import assert from "node:assert/strict";
import { NativeBucket } from "@atlas/storage/catalog";

const addressable = "media/27042f4e6eca7d0b2a7ee402.webp";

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
    await verifyMediaDigest(binding, bucket);
  }

  assert.equal(await catalog.size(legacy.key), 4);
  await verifyRegisteredMedia(binding, catalog);
}

async function verifyMediaDigest(binding: R2Bucket, bucket: NativeBucket) {
  const key = addressable;
  const legacy = `${bucket.name}/${key}`;

  await binding.delete(key);
  await binding.put(legacy, "wrong");
  assert.equal(await bucket.copy(key, 5), false);
  assert.equal(await binding.head(key), null);

  await binding.put(legacy, "right");
  await binding.put(key, "wrong");
  assert.equal(await bucket.copy(key, 5), false);
  assert.equal(await (await binding.get(key))?.text(), "wrong");
  await binding.delete(key);

  assert.equal(await bucket.copy(key, 5), true);
  const accepted = await binding.head(key);
  assert.equal(accepted?.checksums.sha256?.byteLength, 32);
  assert.equal(await bucket.verify(key, 5), "valid");
  assert.equal(await bucket.copy(key, 5), true);
  assert.equal((await binding.head(key))?.version, accepted?.version);
  assert.equal(await (await binding.get(key))?.text(), "right");

  await binding.put(legacy, "wrong");
  assert.equal(await bucket.copy(key, 5), false);
  assert.equal(await (await binding.get(key))?.text(), "right");
}

async function verifyRegisteredMedia(binding: R2Bucket, bucket: NativeBucket) {
  const location = "@atlas/upload/00000000-0000-4000-8000-000000000001";
  const asset = {
    key: addressable,
    location,
    bytes: 5,
    mime: "image/webp",
    sourcePath: "catalog/figure.webp",
  };
  const encoder = new TextEncoder();

  assert.equal(await bucket.verify(asset.key, 5, location), "missing");
  await binding.put(location, "wrong");
  assert.equal(await bucket.verify(asset.key, 5, location), "corrupt");
  const sha256 = await crypto.subtle.digest("SHA-256", encoder.encode("wrong"));
  await binding.put(location, "wrong", { sha256 });
  assert.equal(await bucket.verify(asset.key, 5, location), "corrupt");
  await assert.rejects(bucket.put(asset, encoder.encode("wrong")), /assinatura/);
  await assert.rejects(bucket.put(asset, encoder.encode("right")), /objeto divergente/);
  assert.equal(await (await binding.get(location))?.text(), "wrong");

  await binding.put(location, "right");
  assert.equal(await bucket.verify(asset.key, 5, location), "valid");
  const accepted = await binding.head(location);
  await bucket.put(asset, encoder.encode("right"));
  assert.equal((await binding.head(location))?.version, accepted?.version);

  await binding.delete(location);
  await bucket.put(asset, encoder.encode("-right-").subarray(1, 6));
  assert.equal((await binding.head(location))?.checksums.sha256?.byteLength, 32);
  assert.equal(await bucket.verify(asset.key, 5, location), "valid");
  assert.equal(await bucket.verify(asset.key, 4, location), "corrupt");
}

async function verifyCopy(binding: R2Bucket, key: string, body: Uint8Array) {
  const copy = await binding.get(key);

  assert.ok(copy);
  assert.equal(copy.httpMetadata?.contentType, "audio/flac");
  assert.equal(copy.httpMetadata?.cacheControl, "public, max-age=31536000, immutable");
  assert.equal(copy.customMetadata?.source, "catalog/lesson.flac");
  assert.deepEqual(new Uint8Array(await copy.arrayBuffer()), body);
}

import assert from "node:assert/strict";
import { type MediaBinding, NativeBucket } from "@atlas/storage/catalog";
import { origin } from "../../index";
import type { Service } from "../checks";

export async function nativeStorage(binding: MediaBinding, site: Service) {
  const bucket = new NativeBucket("study", binding);
  const figure = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="20">',
    '<text x="1" y="15">1:1000</text></svg>',
  ].join("");
  const body = new TextEncoder().encode(figure);
  const asset = {
    key: "media/escala.svg",
    sourcePath: "assets/escala.svg",
    bytes: body.byteLength,
    mime: "image/svg+xml",
  };
  const legacy = { ...asset, key: `${bucket.name}/${asset.key}` };

  await bucket.put(legacy, body);
  assert.equal(await bucket.copy(asset.key, body.byteLength), true);

  const response = await site.fetch(`${origin}/api/acervo/midia/escala.svg`, {
    headers: { range: "bytes=0-3" },
  });
  assert.equal(response.status, 206);
  assert.equal(response.headers.get("content-range"), `bytes 0-3/${body.length}`);
  assert.equal(response.headers.get("content-type"), asset.mime);
  assert.equal(await response.text(), "<svg");
}

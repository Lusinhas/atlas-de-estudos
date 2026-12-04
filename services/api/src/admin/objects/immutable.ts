import { Failure } from "../../runtime";

export async function storeObject(
  bucket: R2Bucket,
  location: string,
  bytes: Uint8Array<ArrayBuffer>,
  mime: string,
) {
  const created = await bucket.put(location, bytes, {
    onlyIf: { etagDoesNotMatch: "*" },
    httpMetadata: { contentType: mime },
  });

  if (created) {
    return;
  }

  const stored = await bucket.get(location);

  if (stored && stored.size === bytes.length) {
    const data = new Uint8Array(await stored.arrayBuffer());

    if (data.every((value, index) => value === bytes[index])) {
      return;
    }
  } else {
    await stored?.body.cancel();
  }

  throw new Failure(
    409,
    "ASSET_CONFLICT",
    "Já existe um arquivo diferente com essa chave.",
  );
}

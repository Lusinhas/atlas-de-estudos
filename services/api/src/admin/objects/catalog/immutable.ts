import { Failure } from "../../../runtime";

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

  if (!created && !(await checkObject(bucket, location, bytes))) {
    conflict();
  }
}

export async function checkObject(
  bucket: R2Bucket,
  location: string,
  bytes: Uint8Array<ArrayBuffer>,
) {
  const stored = await bucket.get(location);

  if (!stored) {
    return false;
  }

  if (stored.size === bytes.length) {
    const data = new Uint8Array(await stored.arrayBuffer());

    if (
      data.length === bytes.length &&
      data.every((value, index) => value === bytes[index])
    ) {
      return true;
    }
  } else {
    await stored.body.cancel();
  }

  return conflict();
}

function conflict(): never {
  throw new Failure(
    409,
    "ASSET_CONFLICT",
    "Já existe um arquivo diferente com essa chave.",
  );
}

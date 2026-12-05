import type { MediaBinding, ObjectBody } from "./types";

const editionMedia = /^media\/([a-f0-9]{24})\.webp$/;

export type ObjectIntegrity = "valid" | "missing" | "corrupt";

export function mediaDigest(key: string): string | undefined {
  return editionMedia.exec(key)?.[1];
}

export async function mediaChecksum(body: ArrayBuffer | Uint8Array, digest: string) {
  const checksum = await crypto.subtle.digest("SHA-256", digestBytes(body));

  return matchesChecksum(checksum, digest) ? checksum : undefined;
}

function digestBytes(body: ArrayBuffer | Uint8Array): BufferSource {
  if (body instanceof ArrayBuffer) {
    return body;
  }

  return body.buffer instanceof ArrayBuffer
    ? new Uint8Array(body.buffer, body.byteOffset, body.byteLength)
    : Uint8Array.from(body);
}

export async function verifyObject(
  binding: MediaBinding,
  location: string,
  expected: number,
  digest?: string,
): Promise<ObjectIntegrity> {
  const object = await binding.head(location);

  if (!object) {
    return "missing";
  }

  if (object.size !== expected) {
    return "corrupt";
  }

  if (!digest) {
    return "valid";
  }

  const checksum = object.checksums?.sha256;

  if (checksum?.byteLength === 32) {
    return matchesChecksum(checksum, digest) ? "valid" : "corrupt";
  }

  const current = await binding.get(location);

  return current ? verifyBody(current, expected, digest) : "missing";
}

async function verifyBody(
  body: ObjectBody,
  expected: number,
  digest: string,
): Promise<ObjectIntegrity> {
  const checksum = body.checksums?.sha256;

  if (body.size !== expected || checksum?.byteLength === 32) {
    await body.body.cancel();

    return body.size === expected && checksum && matchesChecksum(checksum, digest)
      ? "valid"
      : "corrupt";
  }

  const bytes = await body.arrayBuffer();

  return bytes.byteLength === expected && (await mediaChecksum(bytes, digest))
    ? "valid"
    : "corrupt";
}

function matchesChecksum(checksum: ArrayBuffer, digest: string) {
  const prefix = new Uint8Array(checksum, 0, 12);

  return (
    Array.from(prefix, (byte) => byte.toString(16).padStart(2, "0")).join("") === digest
  );
}

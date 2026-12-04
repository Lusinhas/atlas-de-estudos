import { createHash } from "node:crypto";
import { join } from "node:path";
import { absent } from "../../archive/cache";
import type { Picture } from "../images";

export function valid(image: Picture) {
  return (
    image &&
    /^[a-f0-9]{64}$/u.test(image.sha256) &&
    image.filename === `${image.sha256.slice(0, 24)}.webp` &&
    [image.bytes, image.width, image.height].every(
      (v) => Number.isSafeInteger(v) && v > 0,
    )
  );
}

export async function restoreFile(source: string, target: string, image: Picture) {
  try {
    const file = Bun.file(join(source, image.filename));

    if (file.size !== image.bytes) {
      return false;
    }

    const bytes = await file.bytes();

    if (digest(bytes) !== image.sha256) {
      return false;
    }

    await Bun.write(join(target, image.filename), bytes);

    return true;
  } catch (error) {
    if (!absent(error)) {
      throw error;
    }

    return false;
  }
}

export function digest(bytes: string | Uint8Array) {
  return createHash("sha256").update(bytes).digest("hex");
}

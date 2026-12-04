import { createHash } from "node:crypto";
import { absent, fingerprint } from "../archive/cache";
import type { Add } from "./projection";

export const maxBytes = 16 * 1024 * 1024;
export async function readProjection(cached: string, path: string, add: Add) {
  try {
    const file = Bun.file(cached);

    if (file.size > maxBytes + 130) {
      return false;
    }

    const bytes = await file.bytes();
    const first = new TextDecoder().decode(bytes.subarray(0, 130));

    if (!/^[a-f0-9]{64}\n[a-f0-9]{64}\n$/u.test(first)) {
      return false;
    }

    const body = bytes.subarray(130);
    const checksum = createHash("sha256").update(body).digest("hex");

    if (
      checksum !== first.slice(65, 129) ||
      (await fingerprint(path)) !== first.slice(0, 64)
    ) {
      return false;
    }

    const text = new TextDecoder().decode(body);

    for (const row of text.split("\n")) {
      if (row) {
        add(JSON.parse(row));
      }
    }

    return true;
  } catch (error) {
    if (!absent(error)) {
      throw error;
    }

    return false;
  }
}

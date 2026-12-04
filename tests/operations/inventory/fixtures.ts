import type { Asset } from "../../../packages/database/src/source";

export function asset(key: string): Asset {
  return {
    key,
    bytes: 3,
    sourcePath: "file",
    mime: "image/webp",
    alt: "Figura",
  };
}

import { existsSync } from "node:fs";

export const hasCatalog = existsSync(
  new URL("../../services/api/data/", import.meta.url),
);
export const hasArtwork = existsSync(
  new URL("../../services/web/public/", import.meta.url),
);
export const hasDatabase = existsSync(
  new URL("../../packages/database/data/", import.meta.url),
);

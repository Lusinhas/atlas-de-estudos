import { AssetStorage, storageKey } from "@atlas/storage";

import { type Context, first, invalid, missing } from "../runtime";

export async function download({ env, path, request }: Context) {
  if (!["GET", "HEAD"].includes(request.method)) {
    missing();
  }

  const key = storageKey(path.slice(1));

  if (!key) {
    invalid("Caminho de arquivo inválido.");
  }

  const asset = await locate(env.DB, key);

  if (!asset) {
    missing();
  }

  const storage = new AssetStorage({
    head: () => env.R2.head(asset.location),
    get: (_key, options?: R2GetOptions) => env.R2.get(asset.location, options),
  });
  const response = await storage.read(request, key, asset.mime);

  return response ?? missing();
}

interface MediaObject {
  mime: string;
  location: string;
}

async function locate(db: D1Database, key: string) {
  try {
    return await first<MediaObject>(
      db,
      "SELECT mime,coalesce(object_key,key) AS location FROM assets WHERE key=?",
      key,
    );
  } catch (error) {
    if (
      !(error instanceof Error) ||
      !/no such column: object_key\b/i.test(error.message)
    ) {
      throw error;
    }

    return first<MediaObject>(
      db,
      "SELECT mime,key AS location FROM assets WHERE key=?",
      key,
    );
  }
}

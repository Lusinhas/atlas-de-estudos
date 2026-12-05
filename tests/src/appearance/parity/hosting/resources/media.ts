import { production } from "./contract";

export class PublishedImages {
  private readonly urls = new Map<string, string>();

  find(local: URL) {
    return this.urls.get(local.pathname + local.search);
  }

  discover(payload: unknown) {
    if (!payload || typeof payload !== "object" || !("assets" in payload)) {
      return;
    }

    if (!Array.isArray(payload.assets)) {
      return;
    }

    for (const asset of payload.assets) {
      if (typeof asset?.key !== "string" || typeof asset.url !== "string") {
        continue;
      }

      const file = asset.key.match(
        /^media\/([a-z0-9-]{1,128}\.(?:png|jpe?g|webp|gif|avif))$/i,
      )?.[1];

      if (!file) {
        continue;
      }

      const paths = [`/api/assets/media/${file}`, `/api/acervo/midia/${file}`];
      const target = URL.parse(asset.url, production);

      if (!target || !paths.some((path) => target.href === production + path)) {
        continue;
      }

      for (const path of paths) {
        this.urls.set(path, target.href);
      }
    }
  }
}

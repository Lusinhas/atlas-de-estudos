export interface ContentAsset {
  id?: string;
  key?: string;
  url: string;
  alt?: string | null;
  caption?: string | null;
  credit?: string | null;
  width?: number | null;
  height?: number | null;
}

export function safeUrl(value?: string | null) {
  if (!value) {
    return undefined;
  }

  try {
    const url = new URL(value, "https://atlas.internal");

    if (url.protocol === "https:" || url.protocol === "http:") {
      return url.origin === "https://atlas.internal"
        ? url.pathname + url.search + url.hash
        : url.href;
    }
  } catch {
    return undefined;
  }

  return undefined;
}

export type Assets = Record<string, ContentAsset> | ContentAsset[];

export function indexAssets(assets: Assets) {
  return Array.isArray(assets)
    ? Object.fromEntries(
        assets.flatMap((item) =>
          [item.key, item.id]
            .filter((key): key is string => Boolean(key))
            .map((key) => [key, item]),
        ),
      )
    : assets;
}

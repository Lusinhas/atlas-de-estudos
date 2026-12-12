import type { Asset } from "~/features/offline";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";

export interface CachedFigure {
  url: string;
  expandable: boolean;
  svg?: boolean;
}

export type Gallery = Map<string, CachedFigure>;

export function Figures({ assets, images }: { assets: Asset[]; images: Gallery }) {
  return assets.map((asset) => (
    <Picture image={images.get(asset.id)} alt={asset.alt} key={asset.id} />
  ));
}

export function Material({ value, images }: { value: unknown; images: Gallery }) {
  if (Array.isArray(value)) {
    return keyed(value).map(({ key, value: block }) => (
      <Material value={block} images={images} key={key} />
    ));
  }

  const asset = embedded(value);

  return asset ? (
    <Picture image={images.get(asset.key ?? asset.id ?? asset.url)} alt={asset.alt} />
  ) : (
    <RichText value={value} />
  );
}

export function unplaced(assets: Asset[], content: unknown[]) {
  const used = new Set<string>();

  for (const block of content.flat()) {
    const asset = embedded(block);

    if (asset) {
      used.add(asset.key ?? asset.id ?? asset.url);
    }
  }

  return assets.filter(
    (asset) => ![asset.key, asset.id, asset.url].some((key) => key && used.has(key)),
  );
}

function embedded(value: unknown) {
  if (
    value &&
    typeof value === "object" &&
    "type" in value &&
    (value.type === "image" || value.type === "figure")
  ) {
    return ("asset" in value && value.asset ? value.asset : value) as Asset;
  }
}

function Picture({ image, alt = "" }: { image?: CachedFigure; alt?: string }) {
  if (!image) {
    return alt ? <span>{alt}</span> : null;
  }

  const svg = Boolean(image.svg) || /\.svg(?:$|[?#])/i.test(image.url);
  const thumbnail = (
    <img src={image.url} alt={alt} data-svg={svg ? "true" : undefined} />
  );

  return (
    <figure>
      {image.expandable ? (
        <a
          href={image.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`${alt || "Figura da aula"}. Ampliar figura (abre em nova aba)`}
        >
          {thumbnail}
        </a>
      ) : (
        thumbnail
      )}
    </figure>
  );
}

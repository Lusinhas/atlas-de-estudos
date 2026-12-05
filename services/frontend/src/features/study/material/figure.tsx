import { array, firstText, identifier, object, src } from "../data";
import type { Props } from "./blocks";

export function Figure({ value, assets }: Props) {
  const block = object(value);
  const embedded = object(block.asset);
  const id = identifier(block.assetId ?? embedded.id ?? block.asset);
  const key = firstText(block.assetKey, embedded.key);
  const referenced = array(assets)
    .map(object)
    .find((row) => (id && identifier(row.id) === id) || (key && row.key === key));
  const asset = referenced ?? object(object(assets)[id || key]);
  const url = src(block.url ?? block.src ?? embedded.url ?? asset.url ?? asset.href);
  const caption = firstText(block.caption, embedded.caption, asset.caption);
  const alt = firstText(
    block.alt,
    block.altText,
    embedded.alt,
    asset.alt,
    asset.altText,
  );

  return (
    <figure>
      {url ? <img src={url} alt={alt} loading="lazy" /> : alt ? <p>{alt}</p> : null}
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

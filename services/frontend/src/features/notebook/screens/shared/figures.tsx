import type { Asset } from "~/features/notebook/offline";

export function Figures({
  assets,
  images,
}: {
  assets: Asset[];
  images: Map<string, string>;
}) {
  return (
    <>
      {assets
        .filter((asset) => images.has(asset.id))
        .map((asset) => (
          <figure key={asset.id}>
            <img src={images.get(asset.id)} alt={asset.alt ?? ""} />
          </figure>
        ))}
    </>
  );
}

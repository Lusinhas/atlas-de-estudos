import { assetDtoSchema, type ContentBlock, contentBlockSchema } from "@atlas/core";

import { Material } from "@/ui/material";

function media(fetched: unknown[]) {
  return fetched.flatMap((item) => {
    const asset = assetDtoSchema.safeParse(item);

    return asset.success ? [asset.data] : [];
  });
}

export function Text({ value, assets }: { value: unknown; assets: unknown[] }) {
  const items = Array.isArray(value) ? value : [value];
  const blocks = items.flatMap((item): ContentBlock[] => {
    if (typeof item === "string") {
      return [{ type: "paragraph", role: "body", text: item }];
    }

    const block = contentBlockSchema.safeParse(item);

    return block.success ? [block.data] : [];
  });

  return blocks.length ? <Material blocks={blocks} assets={media(assets)} /> : null;
}

export function Picture({ id, assets }: { id: string; assets: unknown[] }) {
  const image = media(assets).find((asset) => asset.id === id);

  return image ? (
    <Material
      blocks={[
        {
          type: "figure",
          asset: { assetId: id, alt: image.alt ?? "" },
          layout: "wide",
        },
      ]}
      assets={[image]}
    />
  ) : null;
}

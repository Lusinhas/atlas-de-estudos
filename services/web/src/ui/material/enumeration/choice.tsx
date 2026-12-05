import type {
  AssetDto,
  ContentBlock,
  QuestionChoiceDto,
  QuestionDetailDto,
} from "@atlas/core";
import { Material } from "../content/blocks";

export function Choice({
  choice,
  assets,
}: {
  choice: Pick<QuestionChoiceDto, "letter" | "content" | "asset">;
  assets: QuestionDetailDto["assets"];
}) {
  const { asset, content } = choice;
  const media = asset ? [...assets, asset] : assets;
  const shown = asset && referencesAsset(content, asset);

  return (
    <div className="bankChoice">
      {content.length > 0 && <Material blocks={content} assets={media} support />}
      {asset && !shown && (
        <Material
          assets={[asset]}
          blocks={[
            {
              type: "figure",
              layout: "inline",
              asset: { assetId: asset.id, alt: asset.alt },
            },
          ]}
        />
      )}
    </div>
  );
}

function referencesAsset(blocks: ContentBlock[], asset: AssetDto): boolean {
  return blocks.some((block) => {
    if (block.type === "subitems") {
      return block.items.some((item) => referencesAsset(item.blocks, asset));
    }

    return (
      block.type === "figure" &&
      (block.asset.assetId === asset.id || block.asset.key === asset.key)
    );
  });
}

import type { QuestionChoiceDto, QuestionDetailDto } from "@atlas/core";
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
  const shown =
    asset &&
    content.some(
      (block) =>
        block.type === "figure" &&
        (block.asset.assetId === asset.id || block.asset.key === asset.key),
    );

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

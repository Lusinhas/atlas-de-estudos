import type { ContentBlock } from "@atlas/core";

import { type Assets, Material } from "@/ui/material";
import { AssessmentPassage, groupAssessment } from "@/ui/material/assessment";
import { InsideFigure } from "@/ui/material/media/frame";

import { Credits } from "../citations";
import { namedMaterial } from "./boundaries";
import { hasSurface, readingGroups } from "./groups";

interface ReadingProps {
  blocks: ContentBlock[];
  assets: Assets;
  title?: string;
  material?: boolean;
}

export function PromptReading({
  blocks,
  assets,
  title = "",
  material: work,
}: ReadingProps) {
  const renderItems = (items: ContentBlock[]) => (
    <PromptReading blocks={items} assets={assets} />
  );

  const material = { assets, renderItems };
  const named = work ?? namedMaterial(title);

  return (
    <div className="promptReading">
      {groupAssessment(blocks, readingGroups).map((group) => {
        if ("type" in group) {
          return <AssessmentPassage key={group.start} passage={group} />;
        }

        if (!hasSurface(group, named)) {
          return (
            <Material
              key={group.start}
              {...material}
              blocks={group.blocks.concat(group.sources, group.notes)}
            />
          );
        }

        return (
          <figure key={group.start} className="promptSupport">
            <InsideFigure value>
              <Material {...material} blocks={group.blocks.flatMap(paragraphs)} />
            </InsideFigure>
            {group.sources.length > 0 && (
              <figcaption>
                <Credits blocks={[...group.sources, ...group.notes]} />
              </figcaption>
            )}
          </figure>
        );
      })}
    </div>
  );
}

function paragraphs(block: ContentBlock): ContentBlock[] {
  if (block.type !== "quote" || /\[\/?[a-z]|\$|\\\(/iu.test(block.text)) {
    return [block];
  }

  const parts = block.text.split(/\r?\n(?:[^\S\n]*\n)+/u);

  if (parts.length < 2 || parts.some((part) => !part.trim() || /[\r\n]/u.test(part))) {
    return [block];
  }

  return parts.map((text, index) =>
    index === parts.length - 1 ? { ...block, text } : { type: "quote", text },
  );
}

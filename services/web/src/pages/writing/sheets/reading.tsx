import type { ContentBlock } from "@atlas/core";
import { type Assets, Inline } from "@/ui/material";
import { byline } from "@/ui/material/documents/boundaries";
import { Icon } from "@/ui/symbols";
import { Directions, GeneralGuidance, rubric } from "../guidance";
import { instruction } from "../presentation/layout";
import type { Section } from "../prompt/sections";
import { PromptReading } from "../support";
import { category, namedMaterial } from "../support/boundaries";
import { directed } from "./titles";

export function Sheet({
  part,
  assets,
  nested,
  enclosed = false,
}: {
  part: Section;
  assets: Assets;
  nested?: boolean;
  enclosed?: boolean;
}) {
  const author = part.title && byline(part.blocks[0]);
  const blocks = author ? part.blocks.slice(1) : part.blocks;
  const task = directed(part.title);
  const general = instruction(part.title);
  const rules = general ? rubric(blocks) : undefined;
  const guidance = !!rules || (general && blocks.some((b) => b.type === "subitems"));
  const Heading = nested ? "h4" : "h3";
  const material = namedMaterial(part.title) || titledWork(part.title, blocks);

  const Wrapper = enclosed ? "section" : "article";

  return (
    <Wrapper
      className={enclosed ? "promptTaskSection" : "promptSheet"}
      data-guidance={guidance || undefined}
      data-instructions={general || undefined}
      data-material={material || undefined}
      data-task={task || undefined}
      id={part.anchor}
    >
      {part.title && (
        <Heading>
          {guidance && <Icon name="document" size={17} />}
          <Inline text={part.title} />
        </Heading>
      )}
      {author && (
        <p className="workByline">
          <Inline text={author} />
        </p>
      )}
      {rules ? (
        <GeneralGuidance rubric={rules} assets={assets} />
      ) : task || guidance ? (
        <Directions blocks={blocks} assets={assets} />
      ) : (
        <PromptReading
          blocks={blocks}
          assets={assets}
          title={part.title}
          material={material}
        />
      )}
    </Wrapper>
  );
}

function titledWork(title: string, blocks: ContentBlock[]) {
  if (
    !title ||
    directed(title) ||
    instruction(title) ||
    /^(?:glossário|instruções|orientações)\b/iu.test(title)
  ) {
    return false;
  }

  const evidence = blocks.some(
    (b) => b.type === "source" || (b.type === "quote" && (b.source || b.attribution)),
  );

  return (
    Boolean(evidence) &&
    blocks.every((b) => b.type === "source" || category(b) !== "plain")
  );
}

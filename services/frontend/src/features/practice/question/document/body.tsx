import type { Block } from "~/features/practice/ui/layout";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
import { Sources } from "./sources";

export function DocumentBody({ blocks }: { blocks: Block[] }) {
  const groups: Block[][] = [];

  for (const [index, block] of blocks.entries()) {
    const previous = groups.at(-1);
    const kind = previous?.[0].type;
    const attributed =
      block.type === "paragraph" && blocks[index + 1]?.type === "source";

    if (
      previous &&
      ((kind === "source" && block.type === "source") ||
        (kind === "quote" && (block.type === "quote" || attributed)))
    ) {
      previous.push(block);
    } else {
      groups.push([block]);
    }
  }

  return keyed(groups).map(({ key, value }) => {
    switch (value[0].type) {
      case "source":
        return <Sources key={key} blocks={value} />;
      case "quote":
        return (
          <blockquote key={key}>
            {keyed(value).map(({ key, value }) => (
              <Prose key={key} text={value.text} />
            ))}
          </blockquote>
        );
      default:
        return <RichText key={key} value={value[0]} />;
    }
  });
}

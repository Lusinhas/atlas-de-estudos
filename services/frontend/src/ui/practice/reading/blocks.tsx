import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { Figure } from "./figure";
import type { Block } from "./structure";

export function Reading({ blocks }: { blocks?: Block[] }) {
  return (
    <div className="pr-reading">
      {keyed(groups(blocks ?? [])).map(({ key, value }) => (
        <Group key={key} group={value} />
      ))}
    </div>
  );
}

function Group({ group }: { group: Block[] }) {
  const [block] = group;

  if (block.type === "quote" || group.at(-1)?.type === "source") {
    return <Figure group={group} />;
  }

  if (block.type === "subitems") {
    return <Subitems items={block.items ?? []} />;
  }

  return (
    <RichText
      value={block}
      paragraphRole={block.type === "paragraph" ? block.role : undefined}
    />
  );
}

function Subitems({ items }: { items: NonNullable<Block["items"]> }) {
  return (
    <dl>
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label})</dt>
          <dd>
            <Reading blocks={item.blocks} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

function groups(blocks: Block[]) {
  const result: Block[][] = [];

  for (const block of blocks) {
    const previous = result.at(-1);
    const last = previous?.at(-1)?.type;

    if (
      previous &&
      (block.type === "source" || (block.type === "quote" && last === "quote"))
    ) {
      previous.push(block);
    } else {
      result.push([block]);
    }
  }

  return result;
}

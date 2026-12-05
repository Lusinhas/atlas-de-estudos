import type { Block } from "~/features/practice/data";
import { RichText } from "~/ui/content";

export function Reading({ blocks }: { blocks?: Block[] }) {
  return (
    <div className="pr-reading">
      {groups(blocks ?? []).map((group) => {
        const block = group[0];
        const key = block.asset?.key ?? block.text ?? JSON.stringify(block);
        if (block.type === "quote" || group.at(-1)?.type === "source") {
          const source =
            group.at(-1)?.type === "source" ? group.at(-1)?.text : undefined;
          return (
            <figure key={key}>
              {group
                .filter((b) => b.type !== "source")
                .map((b) =>
                  b.type === "quote" ? (
                    <blockquote key={b.asset?.key ?? b.text ?? JSON.stringify(b)}>
                      <RichText value={b.text} />
                    </blockquote>
                  ) : (
                    <RichText
                      key={b.asset?.key ?? b.text ?? JSON.stringify(b)}
                      value={b}
                    />
                  ),
                )}
              {(source || block.attribution) && (
                <figcaption>
                  <RichText value={source ?? block.attribution} />
                </figcaption>
              )}
            </figure>
          );
        }
        if (block.type === "subitems") {
          return (
            <dl key={key}>
              {block.items?.map((item) => (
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
        return <RichText key={key} value={block} />;
      })}
    </div>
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

import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
import type { Block } from "./structure";

export function SourceCaption({ source }: { source: Block }) {
  const destination =
    source.url && /^https?:\/\//i.test(source.url) ? source.url : null;

  return (
    <div className="rich">
      <p>
        {destination ? (
          <a href={destination} target="_blank" rel="noreferrer">
            <Prose compact="label" text={source.text ?? destination} />
          </a>
        ) : (
          <Prose compact="citation" text={source.text} />
        )}
      </p>
    </div>
  );
}

export function Reading({ blocks }: { blocks?: Block[] }) {
  return (
    <div className="pr-reading">
      {groups(blocks ?? []).map((group) => {
        const block = group[0];
        const key = block.asset?.key ?? block.text ?? JSON.stringify(block);

        if (block.type === "quote" || group.at(-1)?.type === "source") {
          const last = group.at(-1);
          const source = last?.type === "source" ? last : undefined;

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
              {(source?.text || source?.url || block.attribution) && (
                <figcaption
                  className={
                    !source && block.attribution ? "pr-attribution" : undefined
                  }
                >
                  {source?.text || source?.url ? (
                    <SourceCaption source={source} />
                  ) : (
                    <RichText value={block.attribution} />
                  )}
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

        return (
          <RichText
            key={key}
            value={block}
            paragraphRole={block.type === "paragraph" ? block.role : undefined}
          />
        );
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

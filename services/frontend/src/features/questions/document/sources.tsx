import { keyed } from "~/ui/common/keys";
import { Prose } from "~/ui/content/prose";
import type { Block } from "~/ui/practice/layout";

export function Sources({ blocks }: { blocks: Block[] }) {
  return (
    <div className="pr-citations">
      {keyed(blocks).map(({ key, value }) => (
        <p key={key}>
          {value.url && /^https?:\/\//i.test(value.url) ? (
            <a href={value.url} target="_blank" rel="noreferrer">
              <Prose
                compact="label"
                text={[value.text ?? value.url, value.provider]
                  .filter(Boolean)
                  .join(" · ")}
              />
            </a>
          ) : (
            <Prose compact="citation" text={value.text} />
          )}
        </p>
      ))}
    </div>
  );
}

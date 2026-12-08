import { keyed } from "~/ui/common/keys";
import { Prose } from "~/ui/content/prose";
import type { Block } from "~/ui/practice";

export function Sources({ blocks }: { blocks: Block[] }) {
  return (
    <div className="pr-citations">
      {keyed(blocks).map(({ key, value }) => (
        <p key={key}>
          <Citation block={value} />
        </p>
      ))}
    </div>
  );
}

function Citation({ block }: { block: Block }) {
  const link = block.url && /^https?:\/\//i.test(block.url) ? block.url : undefined;
  const text = [block.text ?? (link ? undefined : block.url), block.provider]
    .filter(Boolean)
    .join(", ");

  return (
    <>
      {text && <Prose compact="citation" text={text} />}
      {link && (
        <>
          {" "}
          <a
            className="pr-source"
            href={link}
            aria-label={`Ver fonte${text ? `: ${text}` : ""} (abre em nova aba)`}
            target="_blank"
            rel="noreferrer"
          >
            Ver fonte
          </a>
        </>
      )}
    </>
  );
}

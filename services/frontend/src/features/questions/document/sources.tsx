import { keyed } from "~/ui/common/keys";
import { type Block, Citation, webAddress } from "~/ui/practice";

export function Sources({ blocks }: { blocks: Block[] }) {
  return (
    <div className="pr-citations">
      {keyed(blocks).map(({ key, value }) => (
        <p key={key}>
          <Citation text={citation(value)} href={value.url} />
        </p>
      ))}
    </div>
  );
}

function citation(block: Block) {
  const link = webAddress(block.url);

  return [block.text ?? (link ? undefined : block.url), block.provider]
    .filter(Boolean)
    .join(", ");
}

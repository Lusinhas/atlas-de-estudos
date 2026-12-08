import { Box } from "~/features/reading/boxes";
import type { Chapter } from "~/features/reading/content/chapters";
import { type Heading, ReadingText } from "~/features/reading/materials";
import type { Block } from "~/features/reading/publication";
import { WorkedAnswer } from "~/features/reading/solution";
import { keyed } from "~/ui/common/keys";
import { Prose } from "~/ui/content/prose";

const labeled = /^Exemplo resolvido\s*·\s*(.+)$/u;

export function WorkedBlock({ block }: { block: Block }) {
  if (block.type === "list" && Array.isArray(block.items) && block.ordered) {
    return (
      <ol className="st-steps">
        {keyed(block.items).map(({ key, value }) => (
          <li key={key}>
            <Prose compact text={String(value)} />
          </li>
        ))}
      </ol>
    );
  }

  if (block.type === "callout" && block.tone === "success") {
    return <WorkedAnswer title={block.title} text={block.text} />;
  }

  if (block.role === "lead" || block.role === "question") {
    return (
      <p className={block.role === "lead" ? "st-scene" : "st-task-prompt"}>
        <Prose compact text={block.text} />
      </p>
    );
  }

  return <ReadingText blocks={[block]} />;
}

export function WorkedChapter({ chapter }: { chapter: Chapter }) {
  const match = labeled.exec(chapter.title);
  const heading = { id: `${chapter.id}-titulo`, title: chapter.title };
  const kind = match && <span className="sheet-label">Exemplo resolvido</span>;

  return (
    <Box
      id={chapter.id}
      title={match ? match[1] : chapter.title}
      icon="lesson"
      className="st-worked"
      level={(chapter.level ?? 2) >= 4 ? 3 : 2}
      aside={kind}
    >
      {keyed(chapter.blocks).map(({ key }, index) => (
        <Part key={key} blocks={chapter.blocks} index={index} heading={heading} />
      ))}
    </Box>
  );
}

function Part({
  blocks,
  index,
  heading,
}: {
  blocks: Block[];
  index: number;
  heading: Heading;
}) {
  const value = blocks[index];
  const next = blocks[index + 1];

  if (value.type === "paragraph" && next?.type === "table" && next.caption) {
    return <ReadingText blocks={[value, next]} heading={heading} />;
  }

  if (
    value.type === "table" &&
    value.caption &&
    blocks[index - 1]?.type === "paragraph"
  ) {
    return null;
  }

  if (value.type === "table") {
    return <ReadingText blocks={[value]} heading={heading} />;
  }

  return <WorkedBlock block={value} />;
}

import type { Chapter } from "~/features/reading/content/chapters";
import { ReadingText } from "~/features/reading/materials";
import type { Block } from "~/features/reading/publication";
import { WorkedAnswer } from "~/features/reading/solution";
import { keyed } from "~/ui/common/keys";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";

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
  const labeled = /^Exemplo resolvido\s*·\s*(.+)$/u.exec(chapter.title);
  const Heading = chapter.level === 3 ? "h3" : chapter.level === 4 ? "h4" : "h2";
  const heading = {
    id: `${chapter.id}-titulo`,
    title: chapter.title,
  };

  return (
    <section id={chapter.id} className="st-panel st-worked">
      <header className="st-head">
        <Heading id={heading.id}>
          <Icon name="lesson" size={16} />
          <span>
            {labeled ? (
              <>
                <span className="st-label st-worked-kind">Exemplo resolvido</span>
                {labeled[1]}
              </>
            ) : (
              chapter.title
            )}
          </span>
        </Heading>
      </header>
      <div className="st-worked-body">
        {keyed(chapter.blocks).map(({ key, value }, i) => {
          const next = chapter.blocks[i + 1];
          if (value.type === "paragraph" && next?.type === "table" && next.caption) {
            return <ReadingText key={key} blocks={[value, next]} heading={heading} />;
          }

          if (
            value.type === "table" &&
            value.caption &&
            chapter.blocks[i - 1]?.type === "paragraph"
          ) {
            return null;
          }

          if (value.type === "table") {
            return <ReadingText key={key} blocks={[value]} heading={heading} />;
          }

          return <WorkedBlock key={key} block={value} />;
        })}
      </div>
    </section>
  );
}

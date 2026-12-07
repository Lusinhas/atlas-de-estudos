import type { Chapter } from "~/features/reading/content/chapters";
import { ReadingText } from "~/features/reading/materials";
import type { Block } from "~/features/reading/publication";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";
import { WorkedAnswer } from "./answer";

export function Opening({
  scene,
  definition,
}: {
  scene: Chapter;
  definition?: Chapter;
}) {
  return (
    <section id="exemplo-guiado" className="window st-worked">
      <header className="st-head">
        <h2>
          <Icon name="lesson" size={20} />
          Outro exemplo guiado
        </h2>
      </header>
      <div className="st-worked-body" id={scene.id}>
        {definition && (
          <dl className="st-worked-definition" id={definition.id}>
            <dt>
              <Icon name="lesson" size={16} />
              <span>{definition.title}</span>
            </dt>
            <dd>
              <RichText value={definition.blocks} />
            </dd>
          </dl>
        )}
        {keyed(scene.blocks).map(({ key, value }) =>
          value.type === "paragraph" ? (
            <p className="st-scene" key={key}>
              <Prose compact text={value.text} />
            </p>
          ) : (
            <WorkedBlock key={key} block={value} />
          ),
        )}
      </div>
    </section>
  );
}

function WorkedBlock({ block }: { block: Block }) {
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
    <section id={chapter.id} className="window st-worked st-worked-chapter">
      <header className="st-head">
        <Heading id={heading.id}>
          <Icon name="lesson" size={20} />
          <span>
            {labeled ? (
              <>
                <span className="eyebrow st-worked-kind">Exemplo resolvido</span>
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

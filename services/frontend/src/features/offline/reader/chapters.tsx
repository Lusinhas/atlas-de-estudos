import type { ReactNode } from "react";
import type { Packet } from "~/features/offline/storage";
import { type Chapter, Examples, partition } from "~/features/reading/content";
import type { Block } from "~/features/reading/publication";
import { RichText } from "~/ui/content";
import { AtlasIcon, PanelSummary } from "~/ui/elements";
import { Figures, type Gallery, Material, unplaced } from "./figures";

export function Chapters({ packet, images }: { packet: Packet; images: Gallery }) {
  const { lesson, study = {}, assets } = packet.lesson;
  const blocks: Block[] = Array.isArray(lesson.content)
    ? lesson.content.filter((block) => typeof block?.type === "string")
    : [];
  const { theory, examples, exercises } = partition(blocks);
  const sources = blocks.filter((block) => block.type === "source" && block.text);
  const terms = study.unit?.terms ?? [];
  const worked =
    examples.length > 0 ||
    !!study.guided ||
    !!study.examples?.length ||
    !!study.bankExamples?.length;

  return (
    <>
      <Part title="Teoria" open>
        {theory.length ? (
          <Passages chapters={theory} images={images} />
        ) : (
          <RichText value={lesson.content} />
        )}
        {terms.length > 0 && (
          <>
            <h2>Conceitos da unidade</h2>
            <dl className="nb-terms">
              {terms.map(([term, definition]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{definition}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
        <Figures assets={unplaced(assets, blocks)} images={images} />
      </Part>
      {worked && (
        <Part title="Exemplos resolvidos">
          <Examples data={{ lesson: { content: blocks }, study }} />
        </Part>
      )}
      {exercises.length > 0 && (
        <Part title="Exercícios da aula">
          <Passages chapters={exercises} images={images} />
        </Part>
      )}
      {sources.length > 0 && (
        <Part title="Fontes da aula">
          <ul>
            {sources.map((block, index) => (
              <li key={block.id ?? `${index}-${block.text}`}>{block.text}</li>
            ))}
          </ul>
        </Part>
      )}
    </>
  );
}

function Part({
  title,
  open,
  children,
}: {
  title: string;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details className="disclosure nb-panel nb-chapter" open={open}>
      <PanelSummary>
        {title}
        <AtlasIcon name="down" size={16} />
      </PanelSummary>
      <div className="disclosure-content">
        <div className="nb-chapter-body">{children}</div>
      </div>
    </details>
  );
}

function Passages({ chapters, images }: { chapters: Chapter[]; images: Gallery }) {
  return chapters.map((chapter) => (
    <section key={chapter.id} className="nb-passage">
      <h3>{chapter.title}</h3>
      <Material value={chapter.blocks} images={images} />
    </section>
  ));
}

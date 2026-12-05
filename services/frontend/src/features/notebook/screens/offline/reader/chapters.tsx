import type { Packet } from "~/features/notebook/offline/storage";
import {
  Figures,
  type Gallery,
  Material,
  unplaced,
} from "~/features/notebook/screens/shared/figures";
import { type Chapter, Examples, partition } from "~/features/study/reader/content";
import type { Block } from "~/features/study/reader/publication";
import { RichText } from "~/ui/content";

export function Chapters({ packet, images }: { packet: Packet; images: Gallery }) {
  const { lesson, study = {}, assets } = packet.lesson;
  const blocks: Block[] = Array.isArray(lesson.content)
    ? lesson.content.filter((block) => typeof block?.type === "string")
    : [];
  const { theory, examples, exercises } = partition(blocks);
  const sources = blocks.filter((block) => block.type === "source" && block.text);
  const terms = study.unit?.terms ?? [];

  return (
    <>
      <details open>
        <summary>Teoria</summary>
        {theory.length ? (
          <Passages chapters={theory} images={images} />
        ) : (
          <RichText value={lesson.content} />
        )}
        {terms.length > 0 && (
          <>
            <h2>Conceitos da unidade</h2>
            <dl>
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
      </details>
      {examples.length > 0 ||
      study.guided ||
      study.examples?.length ||
      study.bankExamples?.length ? (
        <details>
          <summary>Exemplos resolvidos</summary>
          <Examples data={{ lesson: { content: blocks }, study }} />
        </details>
      ) : null}
      {exercises.length > 0 && (
        <details>
          <summary>Exercícios da aula</summary>
          <Passages chapters={exercises} images={images} />
        </details>
      )}
      {sources.length > 0 && (
        <details>
          <summary>Fontes da aula</summary>
          <ul>
            {sources.map((block, index) => (
              <li key={block.id ?? `${index}-${block.text}`}>{block.text}</li>
            ))}
          </ul>
        </details>
      )}
    </>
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

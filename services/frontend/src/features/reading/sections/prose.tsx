import { type Margin, MarginNotes } from "~/features/reading/margin";
import { ReadingText, readingBlocks } from "~/features/reading/materials";
import { Fractions, Polynomial } from "~/features/reading/pilots";
import type { Study } from "~/features/reading/publication";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";
import { Method } from "./method";
import type { ReadingPage } from "./pages";

interface Props {
  page: ReadingPage;
  study: Study;
  polynomial?: string;
  margin?: Margin;
}

export function ProsePage({ page, study, polynomial, margin }: Props) {
  if (page.kind === "method") {
    return <Method chapters={page.chapters} />;
  }

  const introduction = page.kind === "topics";

  return (
    <article
      className="st-paper st-prose"
      data-introduction={introduction || undefined}
    >
      {page.chapters.map((chapter, index) => {
        const Heading =
          (introduction && index === 0) || chapter.level === 2
            ? "h2"
            : chapter.level === 4
              ? "h4"
              : "h3";
        const blocks = readingBlocks(chapter.blocks, study.formulaGuide);
        const lead = page.kind === "preface" ? blocks[0] : undefined;

        return (
          <section
            key={chapter.id}
            id={chapter.id}
            data-lead={index === 0 || undefined}
          >
            {chapter.level !== undefined && <Heading>{chapter.title}</Heading>}
            {lead && (
              <p className="st-preface">
                <Icon name="lesson" size={16} />
                <span>
                  <Prose compact text={lead.text} />
                </span>
              </p>
            )}
            <ReadingText blocks={lead ? blocks.slice(1) : blocks} />
            {polynomial === chapter.id && <Polynomial />}
            {introduction && index === 0 && study.fractionModel && (
              <Fractions model={study.fractionModel} />
            )}
            <MarginNotes notes={margin?.get(chapter.id)} />
          </section>
        );
      })}
    </article>
  );
}

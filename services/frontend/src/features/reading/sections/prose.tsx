import { Fractions } from "~/features/reading/content/models";
import { ReadingText, readingBlocks } from "~/features/reading/materials";
import { Polynomial } from "~/features/reading/pilots/polynomial";
import type { Study } from "~/features/reading/publication";
import { Prose } from "~/ui/content/prose";
import { AtlasIcon } from "~/ui/elements";
import { Method } from "./method";
import type { ReadingPage } from "./pages";

export function ProsePage({
  page,
  study,
  polynomial,
}: {
  page: ReadingPage;
  study: Study;
  polynomial?: string;
}) {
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
                <AtlasIcon name="lesson" size={20} />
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
          </section>
        );
      })}
    </article>
  );
}

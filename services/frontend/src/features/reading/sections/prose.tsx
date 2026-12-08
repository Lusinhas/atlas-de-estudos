import type { ReactNode } from "react";
import { Box } from "~/features/reading/boxes";
import type { Chapter } from "~/features/reading/content/chapters";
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

interface PartProps extends Omit<Props, "page"> {
  chapter: Chapter;
  page: ReadingPage;
  first: boolean;
}

export function ProsePage(props: Props) {
  const { page } = props;
  const [first] = page.chapters;

  if (page.kind === "method") {
    return <Method chapters={page.chapters} />;
  }

  const body = (
    <div
      className="sheet-body st-paper st-prose"
      data-introduction={page.kind === "topics" || undefined}
    >
      {page.chapters.map((chapter, index) => (
        <Part key={chapter.id} {...props} chapter={chapter} first={index === 0} />
      ))}
    </div>
  );

  return first.level === undefined ? (
    <Untitled>{body}</Untitled>
  ) : (
    <Box tag="article" id={first.id} title={first.title} className="st-section" bare>
      {body}
    </Box>
  );
}

function Untitled({ children }: { children: ReactNode }) {
  return <article className="sheet st-box st-section">{children}</article>;
}

function Part({ chapter, page, study, polynomial, margin, first }: PartProps) {
  const Heading = chapter.level === 4 ? "h4" : "h3";
  const blocks = readingBlocks(chapter.blocks, study.formulaGuide);
  const lead = page.kind === "preface" ? blocks[0] : undefined;
  const titled = chapter.level !== undefined;

  return (
    <section
      id={first && titled ? undefined : chapter.id}
      data-lead={first || undefined}
    >
      {!first && titled && <Heading>{chapter.title}</Heading>}
      {lead && <Preface text={lead.text} />}
      <ReadingText blocks={lead ? blocks.slice(1) : blocks} />
      {polynomial === chapter.id && <Polynomial />}
      {page.kind === "topics" && first && study.fractionModel && (
        <Fractions model={study.fractionModel} />
      )}
      <MarginNotes notes={margin?.get(chapter.id)} />
    </section>
  );
}

function Preface({ text }: { text?: string }) {
  return (
    <p className="st-preface">
      <Icon name="lesson" size={16} />
      <span>
        <Prose compact text={text} />
      </span>
    </p>
  );
}

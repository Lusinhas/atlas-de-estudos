import type { ContentBlock, FormulaGuideDto, LessonDetailDto } from "@atlas/core";

import { LessonMaterial as Material } from "../reader/annotations";

import { Bibliography } from "../reader/references";
import type { Part } from "../reader/structure";
import { Rule } from "../study/math/guide";
import { ruleContent } from "../study/math/placement/match";

type PreviewProps = Pick<LessonDetailDto, "assets"> & {
  parts: Part[];
  guide?: FormulaGuideDto;
};

export function Preview({ parts, assets, guide }: PreviewProps) {
  const curated = parts.find(
    (part) => part.kind === "chapter" && part.title === "Primeiro olhar",
  );
  const sources = parts.find((part) => part.kind === "references");
  const chapters = parts.filter((part) => part.kind === "chapter");
  const content = chapters.flatMap((part) => part.blocks);
  const summary =
    curated?.kind === "chapter" && curated.blocks.length
      ? withoutRules(curated.blocks, guide)
      : highlights(withoutRules(content, guide));

  return (
    <article className="lessonBody" aria-label="Revisão rápida">
      {summary.length > 0 && (
        <div className={curated ? "lessonCard opening" : "lessonCard"}>
          <section className="lessonChapter">
            <h2 id="quick-title" className="lessonHeading">
              Revisão rápida
            </h2>
            <Material blocks={summary} assets={assets} />
          </section>
        </div>
      )}
      {guide && (
        <div id="formulas-da-aula">
          <Rule guide={guide} />
        </div>
      )}
      {sources && <Bibliography group={sources} />}
    </article>
  );
}

function withoutRules(content: ContentBlock[], guide?: FormulaGuideDto) {
  return guide ? content.filter((block) => !ruleContent(block, guide)) : content;
}

function highlights(content: ContentBlock[]) {
  const opening = content.find((block) => block.type === "paragraph");
  const table = content.find((block) => block.type === "table");
  const reminder = content.find(
    (block) => block.type === "callout" && block.title === "Para lembrar",
  );
  const selected = [opening, table, reminder].filter(
    (block): block is NonNullable<typeof block> => Boolean(block),
  );

  return selected.length ? selected : firstPassage(content);
}

function firstPassage(content: ContentBlock[]) {
  const first = content.find((block) => block.type !== "heading");

  return first ? [first] : content.slice(0, 1);
}

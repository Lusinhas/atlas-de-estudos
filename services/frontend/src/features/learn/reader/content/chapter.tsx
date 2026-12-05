import { Fragment } from "react";

import type { Assets } from "@/ui/material";
import { FoldLabel, Icon } from "@/ui/symbols";

import { modelAnchor, Strips } from "../../study/math/model";
import { LessonMaterial as Material } from "../annotations";
import type { Role } from "../cards/types";
import { ChapterTitle } from "../panels/title";
import { ResponseField } from "../practice";
import { exampleText } from "../practice/prompt";
import { type Chapter, passages } from "../structure";
import { SourceLink } from "../tasks/source";

export function ChapterText({
  chapter,
  assets,
  appearance: role,
  peer,
}: {
  chapter: Chapter;
  assets: Assets;
  appearance: Role;
  peer?: boolean;
}) {
  const sections = passages(chapter);
  const solutions = sections.filter((part) => part.solution).length;
  const Container = chapter.title ? "section" : "div";

  return (
    <Container
      id={chapter.anchor}
      className={`lessonChapter ${chapter.style}`}
      data-peer={peer || undefined}
    >
      {chapter.aliases?.map((id) => (
        <span className="chapterAlias" key={id} id={id} aria-hidden="true" />
      ))}
      {chapter.activity ? (
        <header className="exerciseHeader">
          <ChapterTitle chapter={chapter} role={role} />
          {chapter.theoryAnchor && (
            <SourceLink id={chapter.theoryAnchor} mode={chapter.contextMode} />
          )}
        </header>
      ) : (
        <>
          {chapter.title && <ChapterTitle chapter={chapter} role={role} />}
          {chapter.theoryAnchor && (
            <SourceLink id={chapter.theoryAnchor} mode={chapter.contextMode} />
          )}
        </>
      )}
      {sections.map((part, index) =>
        part.solution ? (
          <Fragment key={part.offset}>
            <ResponseField
              chapter={chapter}
              multiple={solutions > 1}
              prompt={sections[index - 1]?.blocks ?? chapter.blocks}
            />
            <details
              className={
                chapter.activity
                  ? "lessonSolution exerciseDisclosure"
                  : "lessonSolution"
              }
            >
              <summary className="foldAction" data-relief="">
                {chapter.activity && <Icon name="book" size={17} />}
                <FoldLabel
                  closed={chapter.feedbackLabel ?? "Conferir o raciocínio"}
                  open="Recolher resposta"
                />
              </summary>
              <div className="foldBody">
                <div className="reasoningBody">
                  <Material blocks={part.blocks} assets={assets} />
                </div>
              </div>
            </details>
          </Fragment>
        ) : (
          <Material
            key={part.offset}
            heading={
              part.offset === 0 && chapter.title
                ? {
                    id: chapter.id,
                    text:
                      chapter.exampleTitle ?? chapter.exerciseTitle ?? chapter.title,
                  }
                : undefined
            }
            blocks={role === "example" ? exampleText(part.blocks) : part.blocks}
            assets={assets}
            introduction={
              part.offset === 0 &&
              chapter.reading !== "topic" &&
              (role === "theory" || role === "preface")
            }
          />
        ),
      )}
      {chapter.fractionModel && (
        <div id={modelAnchor.id}>
          <Strips model={chapter.fractionModel} />
        </div>
      )}
      {!sections.some((part) => part.solution) && (
        <ResponseField chapter={chapter} prompt={chapter.blocks} />
      )}
    </Container>
  );
}

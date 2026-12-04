import { useMemo } from "react";
import type { Packet } from "../../data/offline/storage";
import { lessonViews } from "../../pages/learn/reader/navigation/views";
import { outline } from "../../pages/learn/reader/structure";
import { SavedQuestions } from "../../pages/learn/study/exam/origin";
import { guidedDivision } from "../../pages/learn/study/math/division";
import { readingViews } from "../../pages/learn/study/plan/views";
import { FormulaDisplay } from "../../ui/material/content/formula";
import { localAssets, OfflinePart } from "../material";
import { localStudy, localTables } from "../material/tables";

export function Article({ packet }: { packet: Packet }) {
  const { lesson, assets } = packet.lesson;
  const course = lesson.course.slug;
  const study = useMemo(
    () => localStudy(packet.lesson.study, course),
    [packet.lesson.study, course],
  );
  const content = useMemo(
    () => localTables(lesson.content, course),
    [lesson.content, course],
  );
  const figures = localAssets(lesson.id, assets);
  const base = lessonViews(outline(content, study?.introduction, lesson.kind));
  const views = readingViews(base, study, lesson.subtitle, figures, course);
  const sections = [
    ["Teoria", views.teoria],
    ["Exemplos resolvidos", views.exemplos],
    ["Exercícios da aula", views.exercicios],
  ] as const;

  return (
    <FormulaDisplay value={guidedDivision}>
      <SavedQuestions value={new Set(packet.questions.map((q) => q.id))}>
        <article>
          <p>
            {lesson.course.title} · {lesson.readingMinutes} min de leitura
          </p>
          <h1>{lesson.title}</h1>
          {lesson.subtitle && <p>{lesson.subtitle}</p>}
          {sections.map(([name, parts]) => {
            const chapters = parts.filter((part) => part.kind !== "references");

            return (
              chapters.length > 0 && (
                <details key={name} open={name === "Teoria"}>
                  <summary>{name}</summary>
                  <div className="foldBody">
                    {chapters.map((chapter) => (
                      <OfflinePart
                        key={chapter.id}
                        part={chapter}
                        guide={study?.formulaGuide}
                        assets={figures}
                      />
                    ))}
                  </div>
                </details>
              )
            );
          })}
          {views.teoria.flatMap((part) =>
            part.kind === "references"
              ? [
                  <details key={part.id} className="readingPanel lessonSources">
                    <summary>Fontes da aula</summary>
                    <div className="foldBody">
                      <ul>
                        {part.sources.map((source, i) => (
                          <li key={`${source.url}:${source.text}:${String(i)}`}>
                            {source.text ?? source.url}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </details>,
                ]
              : [],
          )}
        </article>
      </SavedQuestions>
    </FormulaDisplay>
  );
}

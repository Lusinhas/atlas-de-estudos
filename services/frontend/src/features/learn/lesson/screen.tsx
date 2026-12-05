import { useMemo } from "react";
import { useLoaderData, useSearchParams } from "react-router";
import { lessonPath } from "@/application/data";
import { FormulaDisplay } from "@/ui/material/content/formula";
import { CourseGate } from "../../pilots/challenge";
import { Application } from "../../pilots/common/applications";
import { QuickGate, useMastery, Verification } from "../mastery";
import {
  Contents,
  LessonBody,
  lessonViews,
  Modes,
  modeOf,
  outline,
  Sequence,
  TextSize,
  useTextSize,
} from "../reader";
import { ReadingJournal } from "../reader/journal";
import { PracticeBook } from "../reader/practice";
import { usePracticeTarget } from "../reader/targets";
import { presentExercises } from "../reader/workshop";
import { readingViews } from "../study";
import { guidedDivision } from "../study/math/division";
import { LessonHeader } from "./header";
import type { loader } from "./index";
import { Preview } from "./preview";

import "@/ui/theme/lesson";

export default function Lesson() {
  const detail = useLoaderData<typeof loader>();
  const { lesson, assets } = detail;
  const [params] = useSearchParams();
  const controls = useTextSize();
  const href = lessonPath(lesson);
  const views = useMemo(() => {
    const sections = outline(lesson.content, detail.study?.introduction, lesson.kind);

    const reading = readingViews(
      lessonViews(sections),
      detail.study,
      lesson.subtitle,
      assets,
      lesson.course.slug,
    );

    return {
      ...reading,
      exercicios: presentExercises(reading.exercicios, detail.exercises, [
        ...reading.exemplos,
        ...reading.teoria,
      ]),
    };
  }, [
    lesson.content,
    detail.study,
    lesson.subtitle,
    lesson.course.slug,
    lesson.kind,
    detail.exercises,
    assets,
  ]);
  const mode = modeOf(params.get("modo"), views);
  const visible = views[mode];
  const mastery = useMastery(lesson.id, lesson.slug, mode);
  const gate = mode === "rapida" && !mastery.allowed;
  usePracticeTarget(mode, views);

  return (
    <CourseGate
      key={lesson.course.slug}
      course={lesson.course.slug}
      title={lesson.course.title}
      lessonId={lesson.id}
    >
      <div className="wrap lessonPage" data-size={controls.size} data-view={mode}>
        <LessonHeader lesson={lesson} stage={detail.stage} />
        <Sequence detail={detail} mode={mode} />
        <div className="lessonColumn">
          <div className="lessonToolbar">
            <Modes href={href} views={views} mode={mode} unlocked={mastery.allowed} />
            {!gate && (
              <div className="lessonTools">
                {mode !== "rapida" && <Contents parts={visible} />}
                <TextSize {...controls} />
              </div>
            )}
          </div>
          <FormulaDisplay value={guidedDivision}>
            <div className="lessonSurface">
              <Application
                lesson={lesson}
                mode={mode}
                returning={params.get("retomada") === "juros"}
              />
              {mode === "rapida" ? (
                <QuickGate
                  checked={mastery.checked}
                  read={mastery.progress.completed}
                  mastered={mastery.verified}
                  error={mastery.error}
                  unavailable={mastery.lookup.absent}
                  retry={mastery.retry}
                  href={href}
                >
                  <Preview
                    parts={views.rapida}
                    assets={assets}
                    guide={detail.study?.formulaGuide}
                  />
                </QuickGate>
              ) : (
                <PracticeBook.Provider
                  value={
                    mode === "exercicios"
                      ? { id: lesson.id, title: lesson.title, href }
                      : null
                  }
                >
                  {mode === "exercicios" && (
                    <Verification
                      key={lesson.id}
                      mastery={mastery}
                      title={lesson.title}
                      href={href}
                    />
                  )}
                  <LessonBody
                    key={`${lesson.id}:${mode}`}
                    parts={visible}
                    assets={assets}
                  />
                </PracticeBook.Provider>
              )}
            </div>
          </FormulaDisplay>
          {!gate && <ReadingJournal detail={detail} progress={mastery.progress} />}
        </div>
      </div>
    </CourseGate>
  );
}

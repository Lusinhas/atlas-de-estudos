import { type Chapter, partition } from "~/features/study/reader/content";
import type { Reading } from "~/features/study/reader/publication";
import { Assessment } from "~/features/study/reader/verification";
import { RichText } from "~/ui/content";
import { Notes } from "./notes";
import type { Progress } from "./progress";

export function Exercises({
  data,
  path,
  progress,
}: {
  data: Reading;
  path: string;
  progress: Progress;
}) {
  const { lesson } = data;
  const exercises = partition(lesson.content ?? []).exercises;

  if (lesson.urlSlug === "fracoes-como-medida-e-reparticao") {
    exercises.sort((a, b) => rank(a) - rank(b));
  }

  return (
    <>
      <Assessment id={lesson.id} progress={progress} />
      {exercises.map((c, i) => {
        const title = c.title.includes("aprofundamento")
          ? "Aprofundamento"
          : `Prática ${i + 1}`;
        const question = c.blocks.find((b) => b.role === "question");
        const intro = c.blocks.filter((b) => b === question || b.role === "lead");
        const solution = c.blocks.filter(
          (b) => !intro.includes(b) && b.role !== "question",
        );

        return (
          <section className="st-exercise st-box" key={c.id} id={c.id}>
            <header>
              <h2>✎  {title}</h2>
            </header>
            <div>
              <RichText value={intro.length ? intro : c.blocks} />
              <Notes
                id={`${lesson.id}/${c.id}`}
                title={`${lesson.title} · ${title}`}
                url={`${path}?modo=exercicios#${c.id}`}
                exercise
              />
              {solution.length > 0 && (
                <details className="st-summary">
                  <summary>Ver resolução</summary>
                  <RichText value={solution} />
                </details>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}

function rank(c: Chapter) {
  if (c.title === "Resolução comentada") {
    return 0;
  }

  if (c.title === "Dois sucos na mesma jarra") {
    return 1;
  }

  return c.title.includes("aprofundamento") ? 3 : 2;
}

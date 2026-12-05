import type { Reading } from "~/features/study/reader/publication";
import { Assessment } from "~/features/study/reader/verification";
import { RichText } from "~/ui/content";
import { Icon } from "~/ui/elements";
import { Notes } from "./notes";
import type { Progress } from "./progress";
import { prompts } from "./prompts";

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
  return (
    <>
      <Assessment id={lesson.id} progress={progress} />
      {prompts(lesson).map((task) => (
        <section className="st-exercise st-box" key={task.id} id={task.anchor}>
          <header id={task.id === task.anchor ? undefined : task.id}>
            <h2 data-contents-title={task.title}>
              {task.category ? (
                <small>{task.category}</small>
              ) : (
                <Icon name="edit" size={21} />
              )}
              <span>{task.title}</span>
            </h2>
          </header>
          <div>
            {task.review && (
              <a className="st-btn st-review" href={path + task.review[1]}>
                <Icon name="lesson" size={16} />
                {task.review[0]}
              </a>
            )}
            <RichText value={task.intro} />
            <Notes
              id={`${lesson.id}/${task.id}`}
              title={`${lesson.title} · ${task.title}`}
              url={`${path}?modo=exercicios#${task.anchor}`}
              exercise
            />
            {task.solution.length > 0 && (
              <details className="st-summary">
                <summary>
                  <Icon name="lesson" size={17} />
                  <span>{task.answer ?? "Conferir o raciocínio"}</span>
                  <span>Recolher resposta</span>
                  <Icon name="down" size={15} />
                </summary>
                <RichText value={task.solution} />
              </details>
            )}
          </div>
        </section>
      ))}
    </>
  );
}

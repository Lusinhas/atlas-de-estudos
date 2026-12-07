import { Notes } from "~/features/reading/notes";
import type { Reading } from "~/features/reading/publication";
import { Reveal } from "~/features/reading/solution";
import { Assessment, type Reader } from "~/features/reading/verification";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";
import { Application } from "./application";
import type { Progress } from "./progress";
import { prompts } from "./prompts";

type Task = ReturnType<typeof prompts>[number];

interface Props {
  data: Reading;
  progress: Progress;
  reader: Reader;
}

export function Exercises({ data, progress, reader }: Props) {
  const { lesson, study } = data;

  return (
    <>
      <Assessment id={lesson.id} progress={progress} reader={reader} />
      {prompts(lesson).map((task) => (
        <Exercise key={task.id} task={task} data={data} path={reader.path} />
      ))}
      {study.application && <Application question={study.application} />}
    </>
  );
}

function Exercise({ task, data, path }: { task: Task; data: Reading; path: string }) {
  const { lesson } = data;

  return (
    <section
      className="st-panel st-exercise"
      data-advanced={task.category === "Aprofundamento" || undefined}
      id={task.anchor}
    >
      <header className="st-head" id={task.id === task.anchor ? undefined : task.id}>
        <h2 data-contents-title={task.title}>
          <span className="st-label">
            <Icon name="edit" size={16} />
            {task.category}
          </span>
          <span>{task.title}</span>
        </h2>
        {task.review && (
          <a className="button quiet small" href={path + task.review[1]}>
            <Icon name="lesson" size={16} />
            {task.review[0]}
          </a>
        )}
      </header>
      <div className="st-exercise-body">
        <div className="st-task-intro">
          {keyed(task.intro).map(({ key, value }) =>
            value.role === "lead" || value.role === "question" ? (
              <p
                key={key}
                className={value.role === "lead" ? "st-task-lead" : "st-task-question"}
              >
                <Prose compact text={value.text} />
              </p>
            ) : (
              <RichText key={key} value={[value]} />
            ),
          )}
        </div>
        <Notes
          id={`${lesson.id}/${task.id}`}
          title={`${lesson.title} · ${task.title}`}
          url={`${path}?modo=exercicios#${task.anchor}`}
          exercise
        />
        {task.solution.length > 0 && (
          <Reveal
            open={task.answer ?? "Conferir o raciocínio"}
            close="Recolher resposta"
            icon="lesson"
          >
            <RichText value={task.solution} inlineListItems />
          </Reveal>
        )}
      </div>
    </section>
  );
}

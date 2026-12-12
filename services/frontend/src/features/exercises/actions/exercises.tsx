import { Assessment, type Quiz, type Reader } from "~/features/exercises/verification";
import { Box } from "~/features/lesson/boxes";
import type { Lesson, Reading } from "~/features/lesson/publication";
import type { Progress } from "~/features/reader/progress";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";
import { Answer } from "./answer";
import { Application } from "./application";
import { prompts } from "./prompts";

type Task = ReturnType<typeof prompts>[number];

interface Props {
  data: Reading;
  progress: Progress;
  reader: Reader;
  quiz: Quiz;
}

export function Exercises({ data, progress, reader, quiz }: Props) {
  const { lesson, study } = data;

  return (
    <>
      <Assessment state={quiz} progress={progress} reader={reader} />
      {prompts(lesson).map((task) => exercise(task, lesson, reader.path))}
      {study.application && <Application question={study.application} />}
    </>
  );
}

function exercise(task: Task, lesson: Lesson, path: string) {
  const extra = task.category === "Aprofundamento" && task.category !== task.title;

  return (
    <Box
      key={task.id}
      id={task.anchor}
      title={heading(task.heading)}
      aside={extra && <span className="sheet-label">{task.category}</span>}
      className="st-exercise"
      bare
    >
      {task.id !== task.anchor && <span id={task.id} className="st-anchor" />}
      <div className="st-exercise-body">
        <Intro task={task} />
        {task.review && (
          <a className="button quiet small st-review" href={path + task.review[1]}>
            <Icon name="lesson" size={16} />
            {task.review[0]}
          </a>
        )}
        <Answer
          id={`${lesson.id}/${task.id}`}
          title={`${lesson.title} · ${task.title}`}
          url={`${path}?modo=exercicios#${task.anchor}`}
          label={task.answer}
          blocks={task.solution}
        />
      </div>
    </Box>
  );
}

function heading({ number, prefix, name }: Task["heading"]) {
  return (
    <>
      {number && (
        <span className="st-marker" aria-hidden="true">
          {number}
        </span>
      )}
      <span>
        {prefix && <span className="visually-hidden">{prefix}</span>}
        {name}
      </span>
    </>
  );
}

function Intro({ task }: { task: Task }) {
  return (
    <div className="st-task-intro">
      {keyed(task.intro).map(({ key, value }) =>
        value.role === "lead" || value.role === "question" ? (
          <p key={key} className={`st-task-${value.role}`}>
            <Prose compact text={value.text} />
          </p>
        ) : (
          <RichText key={key} value={[value]} />
        ),
      )}
    </div>
  );
}

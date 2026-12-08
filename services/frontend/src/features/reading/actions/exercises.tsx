import { Box } from "~/features/reading/boxes";
import { Answer } from "~/features/reading/notes";
import type { Progress } from "~/features/reading/progress";
import type { Reading } from "~/features/reading/publication";
import { Reveal } from "~/features/reading/solution";
import { Assessment, type Quiz, type Reader } from "~/features/reading/verification";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";
import { Application } from "./application";
import { prompts } from "./prompts";

type Task = ReturnType<typeof prompts>[number];

interface Props {
  data: Reading;
  progress: Progress;
  reader: Reader;
  quiz: Quiz;
}

interface ExerciseProps {
  task: Task;
  data: Reading;
  path: string;
}

export function Exercises({ data, progress, reader, quiz }: Props) {
  const { lesson, study } = data;

  return (
    <>
      <Assessment state={quiz} progress={progress} reader={reader} />
      {prompts(lesson).map((task) => (
        <Exercise key={task.id} task={task} data={data} path={reader.path} />
      ))}
      {study.application && <Application question={study.application} />}
    </>
  );
}

function Exercise({ task, data, path }: ExerciseProps) {
  const { lesson } = data;
  const label = task.category !== task.title && (
    <span className="sheet-label">{task.category}</span>
  );

  return (
    <Box
      id={task.anchor}
      title={task.title}
      icon="edit"
      className="st-exercise"
      aside={label}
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
        />
      </div>
      {task.solution.length > 0 && (
        <Reveal
          open={task.answer ?? "Conferir o raciocínio"}
          close="Recolher resposta"
          icon="lesson"
        >
          <RichText value={task.solution} inlineListItems />
        </Reveal>
      )}
    </Box>
  );
}

function Intro({ task }: { task: Task }) {
  return (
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
  );
}

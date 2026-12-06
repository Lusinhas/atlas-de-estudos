import type { Reading, Study } from "~/features/reading/publication";
import { Assessment } from "~/features/reading/verification";
import { keyed } from "~/ui/common/keys";
import { RichText } from "~/ui/content";
import { Prose } from "~/ui/content/prose";
import { AtlasIcon, FoldArrow, PanelSummary } from "~/ui/elements";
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
  const { lesson, study } = data;
  return (
    <>
      <Assessment id={lesson.id} progress={progress} />
      {prompts(lesson).map((task) => (
        <section
          className="st-exercise st-box"
          data-advanced={task.category === "Aprofundamento" || undefined}
          key={task.id}
          id={task.anchor}
        >
          <header id={task.id === task.anchor ? undefined : task.id}>
            <h2 data-contents-title={task.title}>
              {task.category ? (
                <small>
                  <AtlasIcon name="edit" size={21} />
                  {task.category}
                </small>
              ) : (
                <AtlasIcon name="edit" size={21} />
              )}
              <span>{task.title}</span>
            </h2>
            {task.review && (
              <a className="st-btn st-review" href={path + task.review[1]}>
                <AtlasIcon name="lesson" size={16} />
                {task.review[0]}
                <AtlasIcon name="arrow" size={13} />
              </a>
            )}
          </header>
          <div>
            <div className="st-task-intro">
              {keyed(task.intro).map(({ key, value }) =>
                value.role === "lead" || value.role === "question" ? (
                  <p
                    key={key}
                    className={
                      value.role === "lead" ? "st-task-lead" : "st-task-question"
                    }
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
              <details className="st-summary disclosure">
                <PanelSummary className="press-feedback">
                  <AtlasIcon name="lesson" size={17} />
                  <span>{task.answer ?? "Conferir o raciocínio"}</span>
                  <span>Recolher resposta</span>
                  <FoldArrow />
                </PanelSummary>
                <div className="disclosure-content">
                  <RichText value={task.solution} inlineListItems />
                </div>
              </details>
            )}
          </div>
        </section>
      ))}
      {study.application && <Application question={study.application} />}
    </>
  );
}

function Application({ question }: { question: NonNullable<Study["application"]> }) {
  const source = [
    question.board,
    question.year,
    question.phase,
    question.number != null && `Questão ${question.number}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <section className="st-application" id="questoes-da-unidade">
      <header>
        <h2>Aplique na prova</h2>
      </header>
      <a href={`/questoes/${question.questionId}`}>
        <span>
          {source && <small>{source}</small>}
          <strong>{question.title}</strong>
        </span>
        <span className="st-apply-action">
          Resolver questão <AtlasIcon name="arrow" size={16} />
        </span>
      </a>
    </section>
  );
}

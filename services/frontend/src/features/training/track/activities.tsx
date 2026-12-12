import { amount } from "~/features/study/course";
import { SignIn } from "~/features/study/progress";
import type {
  groupedActivities,
  Stage,
  useCourseProgress,
} from "~/features/training/stages";
import { Row } from "./row";

interface Props {
  stage: Stage;
  stages: Stage[];
  sections: ReturnType<typeof groupedActivities>;
  progress: ReturnType<typeof useCourseProgress>;
}

export function Activities({ stage, stages, sections, progress }: Props) {
  const total = stage.items?.length ?? 0;
  const count = stage.items?.filter((item) => progress.done.has(item.id)).length ?? 0;
  const mixed = sections.length > 1;
  const ready = !!progress.member && !progress.loading;

  return (
    <section className="sheet st-checklist" aria-labelledby="training-stage">
      <header className="sheet-head">
        <h2 id="training-stage">
          <span className="st-marker" aria-hidden="true">
            {stages.indexOf(stage) + 1}
          </span>
          {stage.title}
        </h2>
        <p className="meta">
          <span>{`Etapa ${stages.indexOf(stage) + 1} de ${stages.length}`}</span>
          <span>{amount(total, "atividade", "atividades")}</span>
          {ready && <span>{`${count}/${total} concluídas`}</span>}
          {!ready && progress.member !== false && (
            <span className="pr-member" data-pending="" aria-hidden="true">
              {`0/${total} concluídas`}
            </span>
          )}
        </p>
      </header>
      {sections.map(([title, entries]) => (
        <div className="st-set" key={title}>
          {mixed && <h3 className="st-checklist-group">{title}</h3>}
          <ol className="st-rows" start={entries[0]?.number} aria-label={title}>
            {entries.map((entry) => (
              <Row
                key={entry.item.id}
                entry={entry}
                complete={progress.done.has(entry.item.id)}
                member={ready}
                toggle={progress.toggle}
              />
            ))}
          </ol>
        </div>
      ))}
      {progress.member === false && (
        <p className="st-visitor st-checklist-note">
          <span>Entre para marcar o que você já fez neste treino.</span>
          <SignIn label="Entrar" quiet />
        </p>
      )}
    </section>
  );
}

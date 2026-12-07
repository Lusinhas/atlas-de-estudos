import type {
  groupedActivities,
  Stage,
  useCourseProgress,
} from "~/features/training/stages";
import { AtlasIcon } from "~/ui/elements";
import { Row } from "./row";

const icons: Record<string, string> = {
  Aulas: "lesson",
  "Exercícios do Atlas": "edit",
  "Questões de vestibular": "question",
  Redações: "essay",
};

interface Props {
  stage: Stage;
  position: number;
  total: number;
  sections: ReturnType<typeof groupedActivities>;
  progress: ReturnType<typeof useCourseProgress>;
}

export function Activities({ stage, position, total, sections, progress }: Props) {
  const count = stage.items?.length ?? 0;

  return (
    <section className="st-section st-activities" aria-labelledby="training-stage">
      <header className="section-head">
        <div>
          <span className="eyebrow">
            Etapa {position} de {total}
          </span>
          <h2 id="training-stage">{stage.title}</h2>
        </div>
        <p>
          <b>{count}</b> {count === 1 ? "atividade" : "atividades"}
        </p>
      </header>
      {sections.map(([title, entries], index) => (
        <section
          key={title}
          className="st-group"
          aria-labelledby={`training-activities-${index + 1}`}
        >
          <h3 className="eyebrow" id={`training-activities-${index + 1}`}>
            <AtlasIcon name={icons[title] ?? "lesson"} size={16} />
            {title}
          </h3>
          <ol className="list" start={entries[0]?.number}>
            {entries.map((entry) => (
              <Row
                key={entry.item.id}
                entry={entry}
                complete={progress.done.has(entry.item.id)}
                toggle={progress.toggle}
              />
            ))}
          </ol>
        </section>
      ))}
    </section>
  );
}

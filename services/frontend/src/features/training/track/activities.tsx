import { amount } from "~/features/study/course";
import { Group, Panel } from "~/features/study/layout";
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
  const count = amount(stage.items?.length ?? 0, "atividade", "atividades");

  return (
    <Panel
      title={stage.title}
      meta={`Etapa ${position} de ${total} · ${count}`}
      heading="training-stage"
      className="st-activities"
    >
      {sections.map(([title, entries], index) => {
        const id = `training-activities-${index + 1}`;

        return (
          <div className="st-set" key={title}>
            <Group
              id={id}
              title={title}
              marker={<AtlasIcon name={icons[title] ?? "lesson"} size={16} />}
              meta={amount(entries.length, "atividade", "atividades")}
            />
            <ol className="st-rows" start={entries[0]?.number} aria-labelledby={id}>
              {entries.map((entry) => (
                <Row
                  key={entry.item.id}
                  entry={entry}
                  complete={progress.done.has(entry.item.id)}
                  toggle={progress.toggle}
                />
              ))}
            </ol>
          </div>
        );
      })}
    </Panel>
  );
}

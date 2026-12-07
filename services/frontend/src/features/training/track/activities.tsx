import { amount } from "~/features/study/course";
import { Group, Panel } from "~/features/study/layout";
import type {
  groupedActivities,
  Stage,
  useCourseProgress,
} from "~/features/training/stages";
import { Icon } from "~/ui/elements";
import { Row } from "./row";

const icons: Record<string, string> = {
  Aulas: "lesson",
  "Exercícios do Atlas": "edit",
  "Questões de vestibular": "question",
  Redações: "essay",
};

interface Props {
  stage: Stage;
  stages: Stage[];
  sections: ReturnType<typeof groupedActivities>;
  progress: ReturnType<typeof useCourseProgress>;
}

export function Activities({ stage, stages, sections, progress }: Props) {
  const count = amount(stage.items?.length ?? 0, "atividade", "atividades");
  const position = `Etapa ${stages.indexOf(stage) + 1} de ${stages.length}`;

  return (
    <Panel title={stage.title} meta={[position, count]} heading="training-stage">
      {sections.map(([title, entries], index) => {
        const id = `training-activities-${index + 1}`;

        return (
          <div className="st-set" key={title}>
            <Group
              id={id}
              title={title}
              marker={<Icon name={icons[title] ?? "lesson"} size={16} />}
              meta={amount(entries.length, "atividade", "atividades")}
            />
            <ol className="st-rows" start={entries[0]?.number} aria-labelledby={id}>
              {entries.map((entry) => (
                <Row
                  key={entry.item.id}
                  entry={entry}
                  complete={progress.done.has(entry.item.id)}
                  member={progress.member}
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

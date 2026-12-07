import type { Lesson } from "~/features/reading/publication";
import { amount, groups } from "~/features/study/course";
import { Section } from "~/features/study/layout";
import type { Stage } from "~/features/training/stages";
import { Directory } from "./stage";

interface StagesProps {
  course: string;
  stages: Stage[];
  active: string | null;
}

export function Stages({ course, stages, active }: StagesProps) {
  if (!stages.length) {
    return null;
  }

  const lessons = stages.reduce((sum, stage) => sum + (stage.lessons?.length ?? 0), 0);
  const open = stages.find(({ slug }) => slug === active) ?? stages[0];

  return (
    <Section title="Etapas do curso" meta={amount(lessons, "aula", "aulas")}>
      {stages.map((stage) => (
        <Directory
          key={stage.id}
          course={course}
          title={stage.title}
          slug={stage.slug}
          number={stage.position + 1}
          open={stage.id === open.id}
          lessons={stage.lessons ?? []}
          train={stage.trackSlug}
        />
      ))}
    </Section>
  );
}

interface ComplementsProps {
  course: string;
  lessons: Lesson[];
  staged: boolean;
}

export function Complements({ course, lessons, staged }: ComplementsProps) {
  if (!lessons.length) {
    return null;
  }

  const title = staged ? "Aulas complementares por unidade" : "Unidades do curso";
  const units = groups(lessons, (lesson) => lesson.module?.title ?? "Outras aulas");

  return (
    <Section title={title} meta={amount(lessons.length, "aula", "aulas")}>
      {units.map(([name, list], index) => (
        <Directory
          key={name}
          course={course}
          lessons={list}
          slug={list[0].module?.slug ?? "unidade"}
          title={name}
          open={!staged && index === 0}
        />
      ))}
    </Section>
  );
}

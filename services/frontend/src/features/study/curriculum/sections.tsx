import type { Lesson } from "~/features/lesson/publication";
import { amount, groups } from "~/features/study/course";
import { Directory } from "~/features/study/directory";
import { Panel } from "~/features/study/layout";
import type { Stage } from "~/features/training/stages";
import { EmptyState } from "~/ui/page";

interface StagesProps {
  course: string;
  stages: Stage[];
  active: string | null;
  completed?: Set<string>;
}

interface ComplementsProps {
  course: string;
  lessons: Lesson[];
  staged: boolean;
  completed?: Set<string>;
}

export function Stages({ course, stages, active, completed }: StagesProps) {
  if (!stages.length) {
    return null;
  }

  const lessons = stages.reduce((sum, stage) => sum + (stage.lessons?.length ?? 0), 0);
  const open = stages.find(({ slug }) => slug === active) ?? stages[0];

  return (
    <Panel title="Etapas do curso" meta={[amount(lessons, "aula", "aulas")]}>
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
          completed={completed}
        />
      ))}
    </Panel>
  );
}

export function Complements({ course, lessons, staged, completed }: ComplementsProps) {
  if (!lessons.length) {
    return staged ? null : <Vacant />;
  }

  const title = staged ? "Aulas complementares por unidade" : "Unidades do curso";
  const units = groups(lessons, (lesson) => lesson.module?.title ?? "Outras aulas");

  return (
    <Panel title={title} meta={[amount(lessons.length, "aula", "aulas")]}>
      {units.map(([name, list], index) => (
        <Directory
          key={name}
          course={course}
          lessons={list}
          slug={list[0].module?.slug ?? "unidade"}
          title={name}
          open={!staged && index === 0}
          completed={completed}
        />
      ))}
    </Panel>
  );
}

function Vacant() {
  const action = (
    <a className="button" href="/aulas">
      Voltar à biblioteca
    </a>
  );

  return (
    <Panel title="Unidades do curso">
      <EmptyState status icon="lesson" title="Curso em preparação" action={action}>
        Este curso ainda não tem aulas publicadas.
      </EmptyState>
    </Panel>
  );
}

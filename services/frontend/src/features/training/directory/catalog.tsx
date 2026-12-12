import { amount, type Course } from "~/features/study/course";
import { CatalogItem, CourseIcon } from "~/features/study/layout";
import { TrackProgress } from "~/features/study/progress";
import { places } from "~/features/study/routing";
import { Icon } from "~/ui/elements";
import { EmptyState, PageHeader } from "~/ui/page";
import { descriptions } from "./copy";
import { Sections } from "./tabs";

const summary = "Pratique por disciplina com aulas, questões e redações em sequência.";

export function Training({ items }: { items: Course[] }) {
  return (
    <>
      <PageHeader
        cover="track"
        area="training"
        title={places.training.label}
        description={summary}
      />
      <Sections current="/treinos" />
      <section className="sheet st-catalog" aria-labelledby="treinos-disciplinas">
        <header className="sheet-head">
          <h2 id="treinos-disciplinas">Disciplinas</h2>
          <p className="meta">
            <span>{amount(items.length, "trilha", "trilhas")}</span>
          </p>
        </header>
        {items.length ? (
          <Tracks items={items} />
        ) : (
          <EmptyState status icon="track" title="Nenhum treino publicado">
            Os treinos por disciplina aparecem aqui assim que forem publicados.
          </EmptyState>
        )}
      </section>
    </>
  );
}

function Tracks({ items }: { items: Course[] }) {
  return (
    <ul className="st-items">
      {items.map((track) => (
        <li key={track.id}>
          <CatalogItem
            href={`/treinos/${track.slug}`}
            title={track.title}
            description={descriptions[track.slug] ?? track.description?.trim()}
            icon={<DisciplineIcon course={track} />}
            counts={[
              [track.stageCount ?? 0, "etapa", "etapas"],
              [track.itemCount ?? 0, "atividade", "atividades"],
            ]}
            status={<TrackProgress slug={track.slug} total={track.itemCount ?? 0} />}
          />
        </li>
      ))}
    </ul>
  );
}

function DisciplineIcon({ course }: { course: Course }) {
  if (course.icon || course.category?.icon) {
    return <CourseIcon course={course} size={56} />;
  }

  return <Icon name={course.slug === "matematica" ? "calculator" : "book"} size={32} />;
}

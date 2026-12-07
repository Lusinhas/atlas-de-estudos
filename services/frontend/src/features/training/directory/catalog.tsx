import { amount, type Course } from "~/features/study/course";
import { Blank, CatalogItem, CourseIcon } from "~/features/study/layout";
import { places } from "~/features/study/routing";
import { Icon } from "~/ui/elements";
import { PageHeader } from "~/ui/page";
import { descriptions } from "./copy";
import { Sections } from "./tabs";

const summary = "Pratique por disciplina com aulas, questões e redações em sequência.";

export function Training({ items }: { items: Course[] }) {
  return (
    <>
      <PageHeader area="training" title={places.training.label} description={summary} />
      <Sections current="/treinos" />
      <section className="sheet st-shelf" aria-labelledby="treinos-por-disciplina">
        <header className="sheet-head">
          <h2 id="treinos-por-disciplina">Treinos por disciplina</h2>
          <p className="st-facts">{amount(items.length, "trilha", "trilhas")}</p>
        </header>
        {items.length ? (
          <Tracks items={items} />
        ) : (
          <Blank>Nenhum treino publicado ainda.</Blank>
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
            icon={<CourseIcon course={track} size={48} />}
            facts={[
              ["Etapas", String(track.stageCount ?? 0)],
              ["Atividades", String(track.itemCount ?? 0)],
            ]}
            action={
              <a className="button small" href={`/treinos/${track.slug}`}>
                Abrir treino
                <Icon name="arrow" size={16} />
              </a>
            }
          />
        </li>
      ))}
    </ul>
  );
}

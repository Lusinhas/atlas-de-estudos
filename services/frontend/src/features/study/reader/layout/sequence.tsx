import { Link } from "~/features/study/layout";
import type { Lesson, Reading } from "~/features/study/reader/publication";
import { lessonLink } from "~/features/study/routing";
import { RichText } from "~/ui/content";
import { Icon } from "~/ui/elements";

export function Sequence({
  data,
  strategy,
  quick,
}: {
  data: Reading;
  strategy: boolean;
  quick: boolean;
}) {
  const { lesson, previous, next, study } = data;
  const base = strategy ? "/treinos/estrategias" : `/aulas/${lesson.course?.slug}`;
  const start = study.unit?.lessons?.[0];

  return (
    <aside className="st-sequence st-box">
      <header>
        <small>Na sequência</small>
        <h2>{lesson.course?.title}</h2>
        {study.courseTotal && (
          <p>
            Aula {study.coursePosition} de {study.courseTotal}
          </p>
        )}
      </header>
      {!quick &&
        start &&
        (start.slug !== lesson.urlSlug ? (
          <a href={`${base}/${start.slug}`}>
            <small>Abertura da unidade</small>
            {start.title}
          </a>
        ) : (
          <details>
            <summary>
              Introdução à unidade<strong>{study.unit?.title}</strong>
            </summary>
            {study.unit?.opening?.map((s) => (
              <RichText key={s} value={s} />
            ))}
            {study.unit?.lessons.map((l) => (
              <a key={l.slug} href={`${base}/${l.slug}`}>
                {l.title}
              </a>
            ))}
          </details>
        ))}
      {previous ? (
        <Adjacent
          title={strategy ? "Estratégia anterior" : "Aula anterior"}
          lesson={previous}
        />
      ) : (
        !strategy && <p>Esta aula abre a sequência de estudos.</p>
      )}
      {next && <Adjacent title="A seguir" lesson={next} />}
      <footer>
        <Link href={base}>
          {strategy ? "Ver estratégias de prova" : "Ver aulas do curso"}
          <Icon name="arrow" size={14} />
        </Link>
      </footer>
    </aside>
  );
}

function Adjacent({ title, lesson }: { title: string; lesson: Lesson }) {
  return (
    <a href={lessonLink(lesson)}>
      <small>{title}</small>
      <strong>{lesson.title}</strong>
    </a>
  );
}

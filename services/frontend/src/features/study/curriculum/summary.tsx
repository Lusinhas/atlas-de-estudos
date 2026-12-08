import type { Lesson } from "~/features/reading/publication";
import type { Course } from "~/features/study/course";
import { About, Meter, Panel } from "~/features/study/layout";
import { type Resume, SignIn } from "~/features/study/progress";
import { lessonLink } from "~/features/study/routing";
import { Icon } from "~/ui/elements";

interface Props {
  course: Course;
  lessons: Lesson[];
  next: Resume;
  member?: boolean;
  loading: boolean;
}

interface TallyProps {
  course: string;
  lessons: Lesson[];
  next: Resume;
}

export function Summary({ course, lessons, next, member, loading }: Props) {
  const area = course.category?.name;

  return (
    <aside className="detail-rail" aria-label="Sobre o curso">
      <About title="Sobre o curso" course={course} description={course.description}>
        {area && (
          <a
            className="row-link st-rail-link"
            href={`/aulas?area=${encodeURIComponent(course.area)}`}
          >
            <span>Outros cursos de {area}</span>
            <Icon name="arrow" size={16} />
          </a>
        )}
      </About>
      <Panel title="Seu progresso" heading="progresso-do-curso">
        {member && loading && <Pending />}
        {member && !loading && (
          <Tally course={course.slug} lessons={lessons} next={next} />
        )}
        {!member && <Visitor pending={member === undefined} />}
      </Panel>
    </aside>
  );
}

function Tally({ course, lessons, next }: TallyProps) {
  const total = lessons.length;
  const share = total ? Math.round((next.done / total) * 100) : 0;

  return (
    <>
      <div className="st-tally arrive">
        <p className="st-tally-share">
          <b>{share}%</b>
          <span>
            {next.done} de {total} {total === 1 ? "aula" : "aulas"}
          </span>
        </p>
        <Meter label="Aulas concluídas" value={next.done} max={total} />
      </div>
      {next.lesson && next.done < total && (
        <a className="row-link st-rail-link" href={lessonLink(next.lesson, course)}>
          <span className="st-rail-next">
            <small>{next.done ? "Próxima aula" : "Primeira aula"}</small>
            <strong>{next.lesson.title}</strong>
          </span>
          <Icon name="arrow" size={16} />
        </a>
      )}
    </>
  );
}

function Pending() {
  return (
    <div className="st-tally" aria-busy="true">
      <p>Carregando o progresso…</p>
    </div>
  );
}

function Visitor({ pending }: { pending: boolean }) {
  return (
    <div className="st-tally st-visitor" data-pending={pending || undefined}>
      <p>Entre para acompanhar seu progresso.</p>
      <SignIn label="Entrar" />
    </div>
  );
}

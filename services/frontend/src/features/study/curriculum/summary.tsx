import type { Lesson } from "~/features/reading/publication";
import type { Course } from "~/features/study/course";
import { Meter } from "~/features/study/layout";
import { type Resume, SignIn } from "~/features/study/progress";
import { lessonLink } from "~/features/study/routing";
import { Icon } from "~/ui/elements";

interface Props {
  course: Course;
  lessons: Lesson[];
  next: Resume;
  member?: boolean;
}

export function Summary({ course, lessons, next, member }: Props) {
  const area = course.category?.name;

  return (
    <aside className="detail-rail" aria-label="Sobre o curso">
      <section className="sheet" aria-labelledby="progresso-do-curso">
        <header className="sheet-head">
          <h2 id="progresso-do-curso">Seu progresso</h2>
        </header>
        {member ? (
          <Tally course={course.slug} lessons={lessons} next={next} />
        ) : (
          <Visitor pending={member === undefined} />
        )}
        {area && (
          <a
            className="row-link st-rail-link"
            href={`/aulas?area=${encodeURIComponent(course.area)}`}
          >
            <span>Outros cursos de {area}</span>
            <Icon name="arrow" size={16} />
          </a>
        )}
      </section>
    </aside>
  );
}

function Tally({
  course,
  lessons,
  next,
}: {
  course: string;
  lessons: Lesson[];
  next: Resume;
}) {
  const total = lessons.length;
  const share = total ? Math.round((next.done / total) * 100) : 0;

  return (
    <div className="st-tally arrive">
      <p className="st-tally-share">
        <b>{share}%</b>
        <span>
          {next.done} de {total} {total === 1 ? "aula" : "aulas"}
        </span>
      </p>
      <Meter label="Aulas concluídas" value={next.done} max={total} />
      {next.lesson && next.done < total && (
        <div className="st-tally-next">
          <small>{next.done ? "Próxima aula" : "Primeira aula"}</small>
          <a href={lessonLink(next.lesson, course)}>{next.lesson.title}</a>
        </div>
      )}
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

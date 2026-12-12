import type { Lesson } from "~/features/lesson/publication";
import { Line, Minutes } from "~/features/study/layout";
import { lessonLink } from "~/features/study/routing";
import { Prose } from "~/ui/content/prose";
import { Icon } from "~/ui/elements";

export interface DirectoryProps {
  title: string;
  lessons: Lesson[];
  slug: string;
  course: string;
  open?: boolean;
  number?: number;
  train?: string;
  strategy?: boolean;
  completed?: Set<string>;
}

export function Entries(props: DirectoryProps) {
  const { lessons, course, number, train, slug, strategy, completed } = props;
  const list = strategy ? "Estratégias disponíveis" : "Aulas da unidade";

  return (
    <>
      {lessons.length > 0 && (
        <ol className="st-rows" aria-label={train ? "Aulas da sequência" : list}>
          {lessons.map((lesson, index) => (
            <li key={lesson.id}>
              <Line
                href={lessonLink(lesson, course)}
                marker={number ? `${number}.${index + 1}` : String(index + 1)}
                title={lesson.title}
                detail={
                  lesson.subtitle && <Prose compact="label" text={lesson.subtitle} />
                }
                meta={
                  lesson.readingMinutes > 0 && <Minutes value={lesson.readingMinutes} />
                }
                done={completed?.has(lesson.slug)}
              />
            </li>
          ))}
        </ol>
      )}
      {!lessons.length && (
        <p className="st-note">Esta etapa tem só atividades de treino.</p>
      )}
      {train && (
        <Line
          href={`/treinos/${train}?etapa=${slug}`}
          marker={<Icon name="track" size={16} />}
          title="Praticar esta etapa"
          detail="Atividades do treino guiado"
        />
      )}
    </>
  );
}

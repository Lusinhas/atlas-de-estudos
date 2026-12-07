import type { Lesson } from "~/features/reading/publication";
import { amount, type Course } from "~/features/study/course";
import { Line, Panel } from "~/features/study/layout";
import { AtlasIcon } from "~/ui/elements";

interface Props {
  course: Course;
  stages: number;
  lessons: Lesson[];
  track?: string;
}

export function Summary({ course, stages, lessons, track }: Props) {
  const area = course.category?.name;

  return (
    <aside className="st-aside" aria-label="Sobre o curso">
      <Panel title="Resumo do curso">
        <dl className="st-sheet">
          {sheet(stages, lessons).map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {area && (
          <Line
            action
            href={`/aulas?area=${encodeURIComponent(course.area)}`}
            marker={<AtlasIcon name="lesson" size={16} />}
            title={`Mais cursos de ${area}`}
          />
        )}
      </Panel>
      {track && (
        <Panel title="Treino guiado">
          <p className="st-note">
            Pratique as etapas deste curso com aulas, questões e redações em sequência.
          </p>
          <Line
            action
            href={`/treinos/${track}`}
            marker={<AtlasIcon name="track" size={16} />}
            title="Abrir treino guiado"
          />
        </Panel>
      )}
    </aside>
  );
}

function sheet(stages: number, lessons: Lesson[]) {
  const minutes = lessons.reduce(
    (sum, lesson) => sum + (lesson.readingMinutes || 0),
    0,
  );
  const rows = [["Aulas", amount(lessons.length, "aula", "aulas")]];

  if (stages) {
    rows.unshift(["Etapas", amount(stages, "etapa", "etapas")]);
  }

  if (minutes) {
    rows.push(["Leitura", `${minutes.toLocaleString("pt-BR")} min`]);
  }

  return rows;
}

import type { Lesson } from "~/features/reading/publication";
import { amount, areas, type Course } from "~/features/study/course";
import { Banner, Trail } from "~/features/study/layout";
import { lessonLink } from "~/features/study/routing";
import type { Stage } from "~/features/training/stages";
import { AtlasIcon, ButtonLink } from "~/ui/elements";
import { Complements, Stages } from "./sections";

export interface CourseData {
  course: Course;
  stages: Stage[];
  complements: Lesson[];
}

export function Curriculum({ url, data }: { url: URL; data: CourseData }) {
  const { course, stages, complements } = data;
  const staged = stages.flatMap((stage) => stage.lessons ?? []);
  const first = staged[0] ?? complements[0];
  const track = stages.find((stage) => stage.trackSlug)?.trackSlug;

  return (
    <>
      <Trail
        items={[["Início", "/"], ["Biblioteca de aulas", "/aulas"], [course.title]]}
      />
      <Banner
        area="study"
        eyebrow={`Curso · ${areas[course.area] ?? "Aulas"}`}
        title={course.title}
        description={course.description ?? ""}
        image={`/art/courses/${course.slug}.webp`}
        facts={facts(stages, [...staged, ...complements])}
      >
        {first && (
          <ButtonLink primary href={lessonLink(first, course.slug)}>
            Começar a leitura
            <AtlasIcon name="arrow" size={16} />
          </ButtonLink>
        )}
        {track && (
          <ButtonLink href={`/treinos/${track}`}>Abrir treino guiado</ButtonLink>
        )}
      </Banner>
      <Stages
        course={course.slug}
        stages={stages}
        active={url.searchParams.get("etapa")}
      />
      <Complements
        course={course.slug}
        lessons={complements}
        staged={!!stages.length}
      />
    </>
  );
}

function facts(stages: Stage[], lessons: Lesson[]) {
  const minutes = lessons.reduce(
    (sum, lesson) => sum + (lesson.readingMinutes || 0),
    0,
  );
  const list = [amount(lessons.length, "aula", "aulas")];

  if (stages.length) {
    list.unshift(amount(stages.length, "etapa", "etapas"));
  }

  if (minutes) {
    list.push(`${minutes.toLocaleString("pt-BR")} min`);
  }

  return list;
}

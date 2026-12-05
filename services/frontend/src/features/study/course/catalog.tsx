import { Banner, Link, Section, Trail } from "~/features/study/layout";
import type { Lesson } from "~/features/study/reader/publication";
import { lessonLink } from "~/features/study/routing";
import type { Stage } from "~/features/study/tracks/stages";
import { type Course, groups } from "./outline";
import { Directory } from "./stage";

export interface CourseData {
  course: Course;
  stages: Stage[];
  complements: Lesson[];
}

export function Curriculum({ url, data }: { url: URL; data: CourseData }) {
  const { course, stages, complements } = data;
  const first = stages.flatMap((s) => s.lessons ?? [])[0] ?? complements[0];
  const active = url.searchParams.get("etapa") || stages[0]?.slug;

  return (
    <>
      <Trail
        items={[
          ["Início", "/"],
          ["Biblioteca de aulas", "/aulas"],
        ]}
      />
      <Banner
        title={course.title}
        description={course.description ?? ""}
        image={`/art/courses/${course.slug}.webp`}
      >
        {first && (
          <Link primary href={lessonLink(first, course.slug)}>
            Começar a leitura
          </Link>
        )}
      </Banner>
      <Section title="Etapas do curso">
        {stages.map((s) => (
          <Directory
            key={s.id}
            course={course.slug}
            title={s.title}
            slug={s.slug}
            open={s.slug === active}
            lessons={s.lessons ?? []}
            train={s.trackSlug}
          />
        ))}
      </Section>
      {!!complements.length && (
        <Section title="Aulas complementares por unidade">
          {groups(complements, (l) => l.module?.title ?? "Outras aulas").map(
            ([title, lessons]) => (
              <Directory
                key={title}
                course={course.slug}
                lessons={lessons}
                slug={lessons[0].module?.slug ?? "unidade"}
                title={title}
              />
            ),
          )}
        </Section>
      )}
    </>
  );
}

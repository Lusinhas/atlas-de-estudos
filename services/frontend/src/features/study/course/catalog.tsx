import type { Lesson } from "~/features/reading/publication";
import { Banner, Link, Section, Trail } from "~/features/study/layout";
import { lessonLink } from "~/features/study/routing";
import type { Stage } from "~/features/training/stages";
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
  const requested = url.searchParams.get("etapa");
  const active = stages.find(({ slug }) => slug === requested) ?? stages[0];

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
      {!!stages.length && (
        <Section title="Etapas do curso">
          {stages.map((stage) => (
            <Directory
              key={stage.id}
              course={course.slug}
              title={stage.title}
              slug={stage.slug}
              number={stage.position + 1}
              open={stage.id === active?.id}
              lessons={stage.lessons ?? []}
              train={stage.trackSlug}
            />
          ))}
        </Section>
      )}
      {!!complements.length && (
        <Section
          title={
            stages.length ? "Aulas complementares por unidade" : "Unidades do curso"
          }
        >
          {groups(complements, (l) => l.module?.title ?? "Outras aulas").map(
            ([title, lessons], index) => (
              <Directory
                key={title}
                course={course.slug}
                lessons={lessons}
                slug={lessons[0].module?.slug ?? "unidade"}
                title={title}
                open={!stages.length && index === 0}
              />
            ),
          )}
        </Section>
      )}
    </>
  );
}

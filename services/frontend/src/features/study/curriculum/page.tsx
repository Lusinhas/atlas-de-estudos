import type { Lesson } from "~/features/reading/publication";
import type { Course } from "~/features/study/course";
import { Banner, CourseIcon } from "~/features/study/layout";
import { lessonLink, places } from "~/features/study/routing";
import type { Stage } from "~/features/training/stages";
import { AtlasIcon, ButtonLink } from "~/ui/elements";
import { Crumb } from "~/ui/page";
import { Complements, Stages } from "./sections";
import { Summary } from "./summary";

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
      <Crumb trail={[places.library, { label: course.title }]} />
      <Banner
        area="study"
        eyebrow={`Curso · ${course.category?.name || "Aulas"}`}
        badge={<CourseIcon course={course} size={64} />}
        title={course.title}
        description={course.description ?? ""}
        image={`/art/courses/${course.slug}.webp`}
        cover
      >
        {first && (
          <ButtonLink primary href={lessonLink(first, course.slug)}>
            Começar a leitura
            <AtlasIcon name="arrow" size={16} />
          </ButtonLink>
        )}
      </Banner>
      <div className="st-detail">
        <div className="st-main">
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
        </div>
        <Summary
          course={course}
          stages={stages.length}
          lessons={[...staged, ...complements]}
          track={track}
        />
      </div>
    </>
  );
}

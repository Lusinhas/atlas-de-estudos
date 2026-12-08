import type { Lesson } from "~/features/reading/publication";
import type { Course } from "~/features/study/course";
import { CourseIcon, Data } from "~/features/study/layout";
import {
  type Resume,
  resume,
  useCompletedLessons,
  useMember,
} from "~/features/study/progress";
import { lessonLink, places } from "~/features/study/routing";
import type { Stage } from "~/features/training/stages";
import { Icon } from "~/ui/elements";
import { Crumb } from "~/ui/page";
import { Complements, Stages } from "./sections";
import { Summary } from "./summary";

export interface CourseData {
  course: Course;
  stages: Stage[];
  complements: Lesson[];
}

interface CoverProps {
  data: CourseData;
  lessons: Lesson[];
  next: Resume;
}

export function Curriculum({ url, data }: { url: URL; data: CourseData }) {
  const { course, stages, complements } = data;
  const lessons = [...stages.flatMap((stage) => stage.lessons ?? []), ...complements];
  const member = useMember();
  const completed = useCompletedLessons();
  const next = resume(lessons, completed);
  const unit = { course: course.slug, completed: member ? completed : undefined };

  return (
    <>
      <Crumb trail={[places.library, { label: course.title }]} />
      <Cover data={data} lessons={lessons} next={next} />
      <div className="detail st-detail">
        <div className="detail-main">
          <Stages {...unit} stages={stages} active={url.searchParams.get("etapa")} />
          <Complements {...unit} lessons={complements} staged={!!stages.length} />
        </div>
        <Summary course={course} lessons={lessons} next={next} member={member} />
      </div>
    </>
  );
}

function Cover({ data: { course, stages }, lessons, next }: CoverProps) {
  const track = stages.find((stage) => stage.trackSlug)?.trackSlug;
  const area = course.category?.name;
  const areaLink = `/aulas?area=${encodeURIComponent(course.area)}`;

  return (
    <header className="st-cover">
      <span className="st-cover-icon" aria-hidden="true">
        <CourseIcon course={course} size={64} />
      </span>
      <div className="st-cover-copy">
        {area && area !== course.title && (
          <a className="st-cover-area" href={areaLink}>
            {area}
          </a>
        )}
        <h1>{course.title}</h1>
        {course.description && <p>{course.description}</p>}
        <Data items={facts(stages, lessons)} />
      </div>
      <div className="st-cover-actions">
        {next.lesson && <Continue next={next} course={course.slug} />}
        {track && (
          <a className="button" href={`/treinos/${track}`}>
            <Icon name="track" size={16} />
            Treino guiado
          </a>
        )}
      </div>
    </header>
  );
}

function Continue({ next, course }: { next: Resume; course: string }) {
  const href = next.lesson ? lessonLink(next.lesson, course) : "#";

  return (
    <a className="button primary st-resume" href={href} title={next.label}>
      <span key={next.label} className="arrive">
        {next.label}
      </span>
      <Icon name="arrow" size={16} />
    </a>
  );
}

function facts(stages: Stage[], lessons: Lesson[]) {
  const minutes = lessons.reduce(
    (sum, lesson) => sum + (lesson.readingMinutes || 0),
    0,
  );
  const items: [string, string][] = [
    ["Etapas", stages.length ? stages.length.toLocaleString("pt-BR") : ""],
    ["Aulas", lessons.length.toLocaleString("pt-BR")],
    ["Leitura", minutes ? `${minutes.toLocaleString("pt-BR")} min` : ""],
  ];

  return items.filter(([, value]) => value);
}

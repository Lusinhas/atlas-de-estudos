import { useMemo } from "react";
import type { Lesson } from "~/features/lesson/publication";
import {
  type Course,
  type CourseData,
  duration,
  expandCourse,
} from "~/features/study/course";
import {
  PendingAction,
  type Resume,
  resume,
  useCompletedLessons,
  useMember,
} from "~/features/study/progress";
import { lessonLink, places } from "~/features/study/routing";
import type { Stage } from "~/features/training/stages";
import { Icon } from "~/ui/elements";
import { Crumb, PageHeader } from "~/ui/page";
import { Complements, Stages } from "./sections";
import { Summary } from "./summary";

interface ActionsProps {
  course: string;
  next: Resume;
  track?: string;
  pending: boolean;
}

export function Curriculum({ url, data }: { url: URL; data: CourseData }) {
  const { course, stages, complements } = useMemo(() => expandCourse(data), [data]);
  const lessons = [...stages.flatMap((stage) => stage.lessons ?? []), ...complements];
  const member = useMember();
  const completed = useCompletedLessons();
  const next = resume(lessons, completed);
  const track = stages.find((stage) => stage.trackSlug)?.trackSlug;
  const unit = { course: course.slug, completed: member ? completed : undefined };
  const actions = (next.lesson || track) && (
    <Actions course={course.slug} next={next} track={track} pending={!completed} />
  );

  return (
    <>
      <Crumb trail={[places.library, { label: course.title }]} />
      <PageHeader
        title={course.title}
        meta={facts(course, stages, lessons)}
        actions={actions}
      />
      <div className="detail st-detail">
        <div className="detail-main">
          <Stages {...unit} stages={stages} active={url.searchParams.get("etapa")} />
          <Complements {...unit} lessons={complements} staged={!!stages.length} />
        </div>
        <Summary
          course={course}
          lessons={lessons}
          next={next}
          member={member}
          loading={!!member && !completed}
        />
      </div>
    </>
  );
}

function Actions({ course, next, track, pending }: ActionsProps) {
  return (
    <>
      {next.lesson && pending && <PendingAction />}
      {next.lesson && !pending && <Continue next={next} course={course} />}
      {track && (
        <a className="button" href={`/treinos/${track}`}>
          <Icon name="track" size={16} />
          Treino guiado
        </a>
      )}
    </>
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

function facts(course: Course, stages: Stage[], lessons: Lesson[]) {
  const minutes = course.readingMinutes ?? 0;
  const area = course.category?.name;
  const items = [
    area && area !== course.title ? `Área: ${area}` : "",
    stages.length ? `Etapas: ${stages.length.toLocaleString("pt-BR")}` : "",
    `Aulas: ${lessons.length.toLocaleString("pt-BR")}`,
    minutes > 0 ? `Leitura: ${duration(minutes)}` : "",
  ];

  return items.filter(Boolean);
}

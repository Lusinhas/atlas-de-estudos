import type { Lesson } from "~/features/lesson/publication";
import type { Course } from "~/features/study/course";
import { CourseIcon, Line, Minutes } from "~/features/study/layout";
import { lessonLink } from "~/features/study/routing";
import { Prose } from "~/ui/content/prose";

interface Props {
  lesson: Lesson;
  number: number;
  course?: Course;
}

export function Listing({ lesson, number, course }: Props) {
  const minutes = lesson.readingMinutes;
  const meta = (
    <>
      {course && (
        <span>
          <span className="tag st-course-tag">
            <CourseIcon course={course} size={20} variant="glyph" />
            {course.title}
          </span>
        </span>
      )}
      {minutes > 0 && <Minutes value={minutes} />}
    </>
  );

  return (
    <Line
      href={lessonLink(lesson)}
      marker={number}
      lessonSlug={lesson.slug}
      title={lesson.title}
      detail={lesson.subtitle && <Prose compact="label" text={lesson.subtitle} />}
      meta={(course || minutes > 0) && meta}
    />
  );
}

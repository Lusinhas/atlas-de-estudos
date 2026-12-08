import type { Lesson } from "~/features/reading/publication";
import type { Course } from "~/features/study/course";
import { CourseIcon, Line, Minutes } from "~/features/study/layout";
import { lessonLink } from "~/features/study/routing";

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
        <span className="tag st-course-tag">
          <CourseIcon course={course} size={20} variant="glyph" />
          {course.title}
        </span>
      )}
      {minutes > 0 && <Minutes value={minutes} />}
    </>
  );

  return (
    <Line
      href={lessonLink(lesson)}
      marker={number}
      title={lesson.title}
      detail={lesson.subtitle}
      meta={(course || minutes > 0) && meta}
    />
  );
}

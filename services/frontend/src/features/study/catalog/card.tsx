import type { Course } from "~/features/study/course";
import { type Count, Counts, CourseIcon, Minutes } from "~/features/study/layout";
import { CourseProgress } from "~/features/study/progress";
import { courseLink } from "~/features/study/routing";
import { Island } from "~/ui/islands";

export function CourseCard({ course }: { course: Course }) {
  const description = course.description?.trim();
  const total = course.count ?? 0;
  const minutes = course.readingMinutes ?? 0;

  return (
    <article className="sheet st-card">
      <div className="st-card-body">
        <span className="st-card-icon" aria-hidden="true">
          <CourseIcon course={course} size={64} />
        </span>
        <h3>
          <a href={courseLink(course.slug)}>{course.title}</a>
        </h3>
        {description && <p>{description}</p>}
        <Counts items={counts(course, total)} className="st-card-counts">
          {minutes > 0 && <Minutes value={minutes} />}
        </Counts>
      </div>
      <footer className="sheet-foot st-card-foot">
        <Island
          name="course-progress"
          component={CourseProgress}
          props={{ slug: course.slug, total }}
        />
      </footer>
    </article>
  );
}

function counts(course: Course, total: number): Count[] {
  const lessons: Count = [total, "aula", "aulas"];

  return course.stageCount
    ? [[course.stageCount, "etapa", "etapas"], lessons]
    : [lessons];
}

import { amount, type Course } from "~/features/study/course";
import { CourseIcon } from "~/features/study/layout";
import { CourseProgress } from "~/features/study/progress";
import { courseLink } from "~/features/study/routing";
import { Icon } from "~/ui/elements";
import { Island } from "~/ui/islands";

export function CourseCard({ course }: { course: Course }) {
  const description = course.description?.trim();
  const total = course.count ?? 0;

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
        <span className="meta st-card-facts">
          {!!course.stageCount && (
            <span>
              <Icon name="list" size={16} />
              {amount(course.stageCount, "etapa", "etapas")}
            </span>
          )}
          <span>
            <Icon name="lesson" size={16} />
            {amount(total, "aula", "aulas")}
          </span>
        </span>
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

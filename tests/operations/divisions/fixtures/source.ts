import { dividedCourse } from "./catalog";
import { DivisionPackage } from "./package";

export function dividedSource() {
  const pair = dividedCourse();
  const job = new DivisionPackage(pair);
  const [parent, child] = pair.parts;
  const course = pair.course;
  const module = "modulo";
  const topic = { title: "Matemática", description: "", position: 1 };
  const lesson = {
    ...parent,
    ...pair.before[0],
    courseSlug: course,
    moduleSlug: module,
    position: 4,
    publishedAt: "2020-01-01T00:00:00Z",
  };
  const next = "aula-posterior";
  job.archive.courses.push({ ...topic, slug: course, area: "exatas", level: "livre" });
  job.archive.modules.push({ ...topic, slug: module, courseSlug: course });
  job.archive.lessons.push(lesson, {
    ...lesson,
    sourceKey: next,
    slug: next,
    title: "Posterior",
    position: 5,
  });
  job.archive.courseLessons.push(
    { courseSlug: course, lessonSlug: parent.slug, position: 3 },
    { courseSlug: course, lessonSlug: next, position: 4 },
  );

  return { job, pair, parent, child, next };
}

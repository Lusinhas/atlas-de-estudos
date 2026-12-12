import type { Lesson } from "~/features/lesson/publication";
import type { Stage } from "~/features/training/stages";
import type { Course, Topic } from "./outline";

export interface CourseData {
  course: Course;
  modules?: Topic[];
  stages: Stage[];
  complements: Lesson[];
}

type Listed = Lesson & { moduleId?: string };

export function expandCourse(data: CourseData): CourseData {
  const modules = new Map(data.modules?.map((module) => [module.id, module]));
  const { id, slug, title, area, icon, category } = data.course;
  const summary: Course = { id, slug, title, area, icon, category };

  const expand = ({ moduleId, ...lesson }: Listed): Lesson => ({
    ...lesson,
    course: lesson.course ?? summary,
    module: moduleId === undefined ? lesson.module : modules.get(moduleId),
  });

  const stages = data.stages.map((stage) => ({
    ...stage,
    lessons: stage.lessons?.map(expand),
  }));

  return { ...data, stages, complements: data.complements.map(expand) };
}

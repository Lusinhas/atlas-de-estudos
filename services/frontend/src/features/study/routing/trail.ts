import type { Lesson } from "~/features/reading/publication";
import type { CrumbStep } from "~/ui/page";
import { courseLink } from "./links";

export const places = {
  library: {
    label: "Biblioteca de aulas",
    href: "/aulas",
  },
  training: {
    label: "Treinos guiados",
    href: "/treinos",
  },
  strategies: {
    label: "Estratégias de prova",
    href: "/treinos/estrategias",
  },
} satisfies Record<string, CrumbStep>;

export function lessonTrail({ course }: Lesson): CrumbStep[] {
  if (course?.slug === "estrategias-de-prova") {
    return [places.training, places.strategies];
  }

  if (!course) {
    return [places.library];
  }

  return [places.library, { label: course.title, href: courseLink(course.slug) }];
}

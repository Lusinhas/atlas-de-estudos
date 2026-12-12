import { section } from "~/application/routing/section";
import type { Islands } from "~/ui/islands";

const views = {
  identity: async () => (await import("~/features/identity/layout")).Identity,
  home: async () => (await import("~/features/home")).Home,
  search: async () => (await import("~/features/search/query")).SearchPage,
  study: async () => (await import("~/features/study/screen")).Page,
  practice: async () => (await import("~/features/practice/screen")).Page,
  notebook: async () => (await import("~/features/notebook/screens")).Page,
  editor: async () => (await import("~/features/editor/layout")).Editor,
};

export function view(url: string, status: number, landing = false) {
  const domain = landing ? "identity" : section(new URL(url).pathname);

  return status < 400 && domain ? views[domain]() : undefined;
}

export const islands: Islands = {
  "lesson-progress": async () =>
    (await import("~/features/study/progress")).LessonProgress,
  "course-progress": async () =>
    (await import("~/features/study/progress")).CourseProgress,
};

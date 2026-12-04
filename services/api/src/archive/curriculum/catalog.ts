import catalog from "../../../resources/stages.json";

const stages: Record<string, Record<string, string[]>> = catalog;

export const printedCourses = JSON.stringify(stages);

export function coursePlan(slug: string) {
  return Object.hasOwn(stages, slug) ? stages[slug] : undefined;
}

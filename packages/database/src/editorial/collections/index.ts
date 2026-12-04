import { EditorialInputError } from "../contracts";
import { courseLessons, courses, modules } from "./curriculum";
import { essayModels, essayRepertoires } from "./essays";
import { courseStudyOrders, lessonStudies } from "./study";
import { trainingItems, trainingStages, trainingTracks } from "./training";

const catalog = {
  courses,
  modules,
  course_lessons: courseLessons,
  essay_models: essayModels,
  essay_repertoires: essayRepertoires,
  training_tracks: trainingTracks,
  training_stages: trainingStages,
  training_items: trainingItems,
  lesson_studies: lessonStudies,
  course_study_orders: courseStudyOrders,
};

export type EditorialSection = keyof typeof catalog;
export const editorialSections = Object.freeze(
  Object.keys(catalog) as EditorialSection[],
);

export function collection(section: string) {
  if (!Object.hasOwn(catalog, section)) {
    throw new EditorialInputError("Coleção editorial desconhecida.");
  }

  return catalog[section as EditorialSection];
}

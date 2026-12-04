import type { SourcePackage } from "../runtime";
import { answers, assets, directory, exams, questions } from "./catalog";
import { References } from "./schema";
import {
  curriculum,
  items,
  lessons,
  models,
  prompts,
  repertoires,
  training,
} from "./study";

export * from "./schema";

export function content(source: SourcePackage) {
  const refs = new References(source);

  return [
    ...directory(source, refs),
    exams(source, refs),
    assets(source),
    questions(source, refs),
    ...answers(source),
    ...curriculum(source, refs),
    ...lessons(source, refs),
    prompts(source, refs),
    models(source, refs),
    repertoires(source),
    ...training(source, refs),
    items(source, refs),
  ];
}

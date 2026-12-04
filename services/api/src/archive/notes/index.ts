import type { LessonStudyDto } from "@atlas/core";

import keywords from "../../../resources/keywords.json";
import { isRow } from "../../runtime";
import { afterNote, withoutNote } from "./offsets";

export { explained } from "./derivations";
export { studyTables } from "./tables";

interface Reading {
  content: unknown;
  study: LessonStudyDto | null;
}

const terms = new Map(Object.entries(keywords));

export function publicNotes(key: string | null, reading: Reading): Reading {
  const text = key && terms.get(key);
  const { content, study } = reading;

  if (!text || !Array.isArray(content)) {
    return reading;
  }

  const index = content.findIndex(
    (block) =>
      isRow(block) &&
      block.type === "paragraph" &&
      block.role === "note" &&
      block.text === text &&
      Object.keys(block).length === 3,
  );

  if (index < 0) {
    return reading;
  }

  return {
    content: withoutNote(content, index),
    study: study && { ...study, introduction: afterNote(study.introduction, index) },
  };
}

import type { LessonStudyDto } from "@atlas/core";
import { formatStudyTables, notation } from "@atlas/core/notation";

import type { Row } from "../../runtime";

export function tableNotation(block: Row, course: string): Row {
  const fields = { ...block };

  if (typeof block.caption === "string") {
    fields.caption = notation(block.caption, course);
  }

  if (Array.isArray(block.headers)) {
    fields.headers = cells(block.headers, course);
  }

  if (Array.isArray(block.rows)) {
    fields.rows = block.rows.map((row: unknown) =>
      Array.isArray(row) ? cells(row, course) : row,
    );
  }

  return fields;
}

export function studyTables(study: LessonStudyDto, course: string): LessonStudyDto {
  return formatStudyTables(study, (value) => notation(value, course));
}

function cells(values: unknown[], course: string) {
  return values.map((value) =>
    typeof value === "string" ? notation(value, course) : value,
  );
}

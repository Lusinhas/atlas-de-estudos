import type { LessonStudyDto } from "@atlas/core";
import type { ReactNode } from "react";

import type { Part } from "../../reader/structure";

export type Study = LessonStudyDto;
export type Example = Study["examples"][number];
export type Unit = NonNullable<Study["unit"]>;

export interface Insert {
  kind: "study";
  title: string;
  id: string;
  alias?: string;
  aliases?: string[];
  content: ReactNode;
}

export type ReadingPart = Part | Insert;

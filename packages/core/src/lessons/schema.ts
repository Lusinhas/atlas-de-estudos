import { z } from "zod";
import { LESSON_KINDS } from "./metadata";

export const lessonKindSchema = z.enum(LESSON_KINDS);

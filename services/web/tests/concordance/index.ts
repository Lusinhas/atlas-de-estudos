import type { ExamDetailDto } from "@atlas/core";

import maps from "../../resources/concordance.json";
import { question } from "../bank";

export const id = "536ddf01-2092-595b-a2b2-df930ac5c86d";
export const record = maps[id];
export const detail: ExamDetailDto = {
  exam: {
    ...question.exam,
    id,
    kind: "vestibular",
    sourceUrl: null,
    answerUrl: null,
    questionCount: record.questions.length,
    metadata: {},
  },
  questions: {
    page: 2,
    pageSize: 30,
    total: record.questions.length,
    items: [{ ...question, number: 31, id: record.questions[30] ?? "" }],
  },
};

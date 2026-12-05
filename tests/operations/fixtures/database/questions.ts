import type { Database } from "bun:sqlite";
import {
  type Bank,
  digest,
  questionText,
} from "../../../../packages/database/src/source";
import { insert } from "./insert";

export function questions(
  db: Database,
  bank: Bank,
  exams: Map<string, string>,
  subjects: Map<string, string>,
) {
  const createdAt = bank.manifest.createdAt;

  for (const question of bank.questions) {
    const {
      examSourceKey,
      subjectSlug,
      topicSlug,
      searchText,
      choices,
      solution,
      metadata,
      aliases,
      external,
      ...body
    } = question;
    const questionId = crypto.randomUUID();
    const { statement, context } = body;

    insert(db, "questions", {
      ...body,
      id: questionId,
      examId: exams.get(examSourceKey),
      subjectId: subjects.get(subjectSlug),
      topicId: topicSlug ? subjects.get(topicSlug) : null,
      statementText: searchText ?? questionText(question),
      metadata: {
        ...metadata,
        aliases,
        external: Boolean(external),
        contentHash: digest({ statement, context, choices, solution }),
      },
      createdAt,
    });

    for (const choice of choices) {
      const { letter, content, position } = choice;
      insert(db, "question_choices", {
        id: crypto.randomUUID(),
        questionId,
        letter,
        content,
        position,
      });
    }

    if (solution) {
      insert(db, "question_solutions", {
        id: crypto.randomUUID(),
        questionId,
        ...solution,
        createdAt,
      });
    }
  }
}

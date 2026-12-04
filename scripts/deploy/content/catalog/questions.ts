import { digest, type Question, questionText } from "../../runtime";
import { type Bank, fields, identity, type References, Table } from "../schema";
import { illustration } from "./illustration";

export function questions(source: Bank, refs: References) {
  const rows = source.questions.map((record) => {
    const row = illustration(record);

    return {
      id: identity("question", row.sourceKey),
      exam_id: refs.id("exam", row.examSourceKey),
      subject_id: refs.id("subject", row.subjectSlug),
      topic_id: refs.id("subject", row.topicSlug),
      ...fields(row, "sourceKey", "number", "code", "kind", "difficulty"),
      ...fields(
        row,
        "statement",
        "context",
        "answer",
        "sourceUrl",
        "page",
        "hasSolution",
      ),
      statement_text: row.searchText ?? questionText(row),
      metadata: metadata(row),
      created_at: source.manifest.createdAt,
    };
  });

  return new Table("questions", rows);
}

function metadata(question: Question) {
  const { statement, context, choices, solution, aliases, external } = question;

  return {
    ...question.metadata,
    aliases,
    external: Boolean(external),
    contentHash: digest({ statement, context, choices, solution }),
  };
}

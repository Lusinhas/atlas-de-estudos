import type { Changes, Resource } from "../write/schemas";
import { encoded, snake } from "./columns";

const question = [
  "sourceKey",
  "examId",
  "number",
  "code",
  "kind",
  "statement",
  "context",
  "answer",
  "sourceUrl",
  "page",
];
const essay = [
  "sourceKey",
  "institutionId",
  "year",
  "title",
  "theme",
  "context",
  "sourceUrl",
];

export function reviewAfterEdit(resource: Resource, data: Changes) {
  if (data.metadata !== undefined || !["questions", "essays"].includes(resource)) {
    return { sql: [], values: [] };
  }

  const fields = (resource === "questions" ? question : essay).filter((key) =>
    Object.hasOwn(data, key),
  );
  const changes = fields.map((key) => `${snake(key)} IS NOT ?`);
  const values = fields.map((key) => encoded(data[key]));

  if (resource === "questions" && data.choices !== undefined) {
    changes.push("1");
  }

  if (!changes.length) {
    return { sql: [], values: [] };
  }

  const metadata = "CASE WHEN json_valid(metadata) THEN metadata ELSE '{}' END";
  const sql = `metadata=CASE WHEN ${changes.join(" OR ")}
    THEN json_remove(${metadata},'$.transcription') ELSE metadata END`;

  return { sql: [sql], values };
}

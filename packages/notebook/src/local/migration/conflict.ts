import { fields, type RecordRow } from "../database";
import type { RecoveryRow } from "./row";

export function conflict(old: RecordRow, input: RecoveryRow): RecordRow | undefined {
  const { record } = input;
  if (record.deletedAt || (old.deletedAt === null && same(old.value, record.value))) {
    return;
  }

  const previous = fields(record.value);
  const title = typeof previous.title === "string" ? previous.title : record.recordId;
  const text =
    typeof previous.text === "string" ? previous.text : (textValue(record.value) ?? "");
  const value = { title: `${title} (cópia recuperada)`, text };

  return {
    ...record,
    collection: "note",
    recordId: input.conflictId,
    dirty: false,
    value,
  };
}

function same(left: unknown, right: unknown) {
  if (Object.is(left, right)) {
    return true;
  }

  const serialized = textValue(left);
  return serialized !== undefined && serialized === textValue(right);
}

function textValue(value: unknown) {
  try {
    return JSON.stringify(value);
  } catch {
    return undefined;
  }
}

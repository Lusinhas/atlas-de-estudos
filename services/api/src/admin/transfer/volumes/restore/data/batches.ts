import { Failure } from "../../../../../runtime";

const encoder = new TextEncoder();
const batchBytes = 500_000;
const bindBytes = 2_000_000;

export function* batches<T>(records: T[], project: (record: T) => unknown) {
  let originals: T[] = [];
  let entries: string[] = [];
  let bytes = 2;

  for (const record of records) {
    const entry = JSON.stringify(project(record));
    const size = encoder.encode(entry).length;

    if (size + 2 > bindBytes) {
      throw new Failure(
        413,
        "IMPORT_RECORD_LIMIT",
        "Um registro excede o limite do D1.",
      );
    }

    if (entries.length && bytes + size + 1 > batchBytes) {
      yield { originals, input: `[${entries.join(",")}]` };
      originals = [];
      entries = [];
      bytes = 2;
    }

    bytes += size + (entries.length ? 1 : 0);
    originals.push(record);
    entries.push(entry);
  }

  if (entries.length) {
    yield { originals, input: `[${entries.join(",")}]` };
  }
}

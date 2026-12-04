import { Database } from "bun:sqlite";
import { expect, test } from "bun:test";
import { disputedAnswer } from "../../../src";

test("a contestação editorial é booleana e respeita o estado da transcrição", () => {
  using db = new Database(":memory:");
  const query = db.query<{ disputed: number }, [string]>(
    `SELECT ${disputedAnswer("q")} AS disputed FROM (SELECT ? AS metadata) q`,
  );
  const read = (metadata: unknown) => query.get(JSON.stringify(metadata))?.disputed;

  expect(read({})).toBe(0);
  expect(read({ keyDisputed: "true" })).toBe(0);
  expect(read({ keyDisputed: true })).toBe(1);
  expect(read({ transcription: { status: "pending", keyDisputed: true } })).toBe(0);
  expect(read({ transcription: { status: "verified", keyDisputed: "true" } })).toBe(0);
  expect(read({ transcription: { status: "verified", keyDisputed: true } })).toBe(1);
  expect(query.get("legado")?.disputed).toBe(0);
});

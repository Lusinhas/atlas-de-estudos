import { contentSchema } from "@atlas/core";
import { located } from "../provenance";
import { validSolution } from "../solutions/fields";
import { type Option, priorBodies, type Reading, type Snapshot } from "./types";

export function validReview(row: Reading) {
  const proof = row?.evidence;

  if (
    !row?.key ||
    !row.parent ||
    !validSolution(row) ||
    !validPrevious(row) ||
    !Number.isSafeInteger(row.number) ||
    row.number < 1 ||
    proof?.status !== "verified" ||
    !proof.method?.trim() ||
    !/^https?:\/\//i.test(proof.sourceUrl) ||
    !/^[a-f0-9]{64}$/.test(proof.documentSha256) ||
    !located(row)
  ) {
    return false;
  }

  const snapshots = row.original ? [row.before, row.original] : [row.before];

  snapshots.push(...priorBodies(row.previous));

  if (row.kind === "essay") {
    return snapshots.every(
      (s) =>
        typeof s?.title === "string" &&
        typeof s.theme === "string" &&
        contentSchema.safeParse(s.context).success,
    );
  }

  const choices = row.before?.choices ?? [];

  return row.kind === "question" && snapshots.every((s) => validQuestion(s, choices));
}

function validPrevious({ previous }: Reading): boolean {
  if (previous === undefined) {
    return true;
  }

  const fields = Object.entries(previous ?? {});

  return (
    fields.length > 0 &&
    fields.every(([key, value]) =>
      key === "bodies"
        ? Array.isArray(value) &&
          value.length > 0 &&
          value.every((s) => !!s && typeof s === "object" && !Array.isArray(s))
        : (key === "body" || key === "solution") &&
          !!value &&
          typeof value === "object",
    )
  );
}

function validQuestion(s: Snapshot, expected: Option[]) {
  if (
    !s ||
    !contentSchema.safeParse(s.statement).success ||
    !(s.context === null || contentSchema.safeParse(s.context).success) ||
    !(typeof s.answer === "string" || s.answer === null) ||
    !Array.isArray(s.choices) ||
    s.choices.length !== expected.length
  ) {
    return false;
  }

  const letters = new Set<string>();
  let position = -1;

  return s.choices.every((c, i) => {
    if (
      typeof c?.letter !== "string" ||
      !c.letter ||
      c.letter !== expected[i]?.letter ||
      c.position !== expected[i]?.position ||
      letters.has(c.letter) ||
      !Number.isSafeInteger(c.position) ||
      c.position <= position ||
      !contentSchema.safeParse(c.content).success ||
      !(c.asset === null || typeof c.asset === "string")
    ) {
      return false;
    }

    letters.add(c.letter);
    position = c.position;

    return true;
  });
}

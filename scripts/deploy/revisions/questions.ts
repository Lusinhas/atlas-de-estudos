import { batches } from "./batches";

type Revisions = (readonly [key: string, hash: string])[];

const pending = "q.metadata->>'$.atlasPendingEdition'";
const stored = "q.metadata->>'$.contentHash'";
const expected = "r.value->>1";

function records(group: string) {
  return `FROM json_each(${group}) r JOIN questions q ON q.source_key=r.value->>0`;
}

export function verifyRevisions(revisions: Revisions) {
  return batches(revisions, (group) => {
    const message = "'Reaplique a revisão interrompida antes de atualizar: '";

    return `SELECT json_extract('{}',${message} || q.source_key) ${records(group)}
      WHERE ${pending} IS NOT NULL
      AND (${pending} IS NOT ${expected} OR ${stored} IS NOT ${expected}) LIMIT 1;`;
  });
}

export function completeRevisions(revisions: Revisions) {
  return batches(
    revisions,
    (group) =>
      `UPDATE questions SET metadata=json_remove(metadata,'$.atlasPendingEdition')
       WHERE id IN (SELECT q.id ${records(group)}
       WHERE ${pending}=${expected} AND ${stored}=${expected});`,
  );
}

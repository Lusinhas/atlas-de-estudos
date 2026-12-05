import {
  checkAtomic,
  checkChunkedImport,
  checkQuestionLinks,
  checkRevision,
  checkRoundTrip,
} from "./checks";

export async function checkEditorial(db: D1Database, migrations: string[]) {
  await checkRevision(db, migrations);
  await checkRoundTrip(db);
  await checkQuestionLinks(db);
  await checkAtomic(db);
  await checkChunkedImport(db);
}

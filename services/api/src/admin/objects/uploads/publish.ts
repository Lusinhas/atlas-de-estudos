import type { Environment } from "../../../runtime";
import { storeObject } from "../catalog";
import { abandonUploads, releaseUploads, reserveUploads } from "./ledger";
import type { ObjectUpload } from "./plan";

export async function publishObjects<T>(
  env: Environment,
  uploads: ObjectUpload[],
  statements: D1PreparedStatement[],
) {
  const { DB: db, R2: bucket } = env;

  if (!uploads.length) {
    return db.batch<T>(statements);
  }

  const pending = uploads.map(({ draft, location }) => ({ key: draft.key, location }));
  const locations = JSON.stringify(pending.map(({ location }) => location));
  const complete = releaseUploads(db, locations);
  await reserveUploads(db, pending);
  let writing: string | null = null;

  try {
    for (const { draft, location } of uploads) {
      writing = location;
      await storeObject(bucket, location, draft.bytes, draft.mime);
      writing = null;
    }

    return await db.batch<T>([...statements, complete]);
  } catch (error) {
    await abandonUploads(db, locations, writing);
    throw error;
  }
}

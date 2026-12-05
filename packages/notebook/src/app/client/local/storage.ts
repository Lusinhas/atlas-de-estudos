import {
  type Database,
  localDevice,
  openNotebook,
  recoverRewriteNotebook,
} from "../../../local";

let opening: Promise<Database> | undefined;

export function database() {
  opening ??= initialize().catch((error: unknown) => {
    opening = undefined;
    throw error;
  });

  return opening;
}

async function initialize() {
  const db = await openNotebook();

  try {
    await recoverRewriteNotebook(db);
    await localDevice(db);

    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

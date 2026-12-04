import { type Database, localDevice, openNotebook } from "../../../local";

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
    await localDevice(db);

    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

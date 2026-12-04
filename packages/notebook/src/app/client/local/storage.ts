import {
  browserStorage,
  type Database,
  importStudy,
  localDevice,
  openNotebook,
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
    const device = await localDevice(db);

    await importStudy(db, device.id, browserStorage());

    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

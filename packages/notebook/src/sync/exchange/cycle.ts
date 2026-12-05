import { saveCheckpoint } from "../../local";
import type { Session } from "./context";
import { receive } from "./receive";
import { send } from "./send";

const maxPasses = 4;

export async function cycle(session: Session) {
  const { db } = session;
  const info = await session.remote.membership(session.device.id);

  let cursor = await receive(session);
  let passes = 0;

  for (; passes < maxPasses; passes++) {
    if (!(await send(session))) {
      break;
    }

    cursor = await receive(session);
  }

  if (passes === maxPasses && (await session.records.pending()).length) {
    throw new Error("Há alterações concorrentes. A sincronização será retomada.");
  }

  const lastSyncAt = new Date().toISOString();
  await saveCheckpoint(db, session.credentials.vaultId, { cursor, lastSyncAt });

  return info;
}

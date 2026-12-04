import { saveCheckpoint } from "../../local";
import type { Session } from "./context";
import { receive } from "./receive";
import { send } from "./send";

export async function cycle(session: Session) {
  const { db } = session;
  const info = await session.remote.membership(session.device.id);

  let cursor = await receive(session);

  for (let attempt = 0; attempt < 4; attempt++) {
    if (!(await send(session))) {
      const lastSyncAt = new Date().toISOString();

      await saveCheckpoint(db, session.credentials.vaultId, { cursor, lastSyncAt });

      return info;
    }

    cursor = await receive(session);
  }

  throw new Error("Há alterações concorrentes. A sincronização será retomada.");
}

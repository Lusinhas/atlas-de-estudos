import { vaultCreateSchema } from "@atlas/core";
import { openDB } from "idb";
import { fields } from "../database";

export async function rewriteRows(name?: string): Promise<unknown[]> {
  const database = await openRewrite(name);
  if (!database) {
    return [];
  }

  try {
    return database.objectStoreNames.contains("records")
      ? await database.getAll("records")
      : [];
  } finally {
    database.close();
  }
}

export async function rewriteProfile(name?: string) {
  const database = await openRewrite(name);
  if (!database) {
    return;
  }

  try {
    if (!database.objectStoreNames.contains("meta")) {
      return;
    }

    const profile = fields(await database.get("meta", "profile"));
    const identity = vaultCreateSchema.pick({ vaultId: true, device: true });
    const parsed = identity.safeParse(profile);

    if (!parsed.success || typeof profile.phrase !== "string") {
      return;
    }

    const { vaultId, device } = parsed.data;
    return {
      vaultId,
      phrase: profile.phrase,
      device: { ...device, platform: device.platform ?? "" },
    };
  } finally {
    database.close();
  }
}

async function openRewrite(name = "atlas-caderno") {
  let missing = false;

  return openDB(name, undefined, {
    upgrade(_db, _previous, _current, transaction) {
      missing = true;
      transaction.done.catch(() => undefined);
      transaction.abort();
    },
  }).catch((error: unknown) => {
    if (missing) {
      return undefined;
    }
    throw error;
  });
}

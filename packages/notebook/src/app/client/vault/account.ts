import { storedVault, unlinkDeletedVault } from "../../../local";
import { connect, unlink, unlock } from "../../../sync";
import { database } from "../local/storage";
import { exclusive } from "../updates/queue";
import { refresh } from "../updates/refresh";
import { changed, failure } from "../updates/state";
import { sync } from "./synchronize";

export async function create(name: string) {
  const phrase = await link(name);

  await sync().catch(failure);

  return phrase;
}

export async function join(phrase: string, name: string) {
  await link(name, phrase);
  await sync();
}

async function link(name: string, input?: string) {
  return exclusive(async () => {
    const phrase = await connect(await database(), name, input);

    await refresh();
    changed("link");

    return phrase;
  });
}

export async function phrase() {
  const member = await storedVault(await database());

  if (!member) {
    throw new Error("Conecte este aparelho a um cofre.");
  }

  return member.phrase;
}

export const disconnect = () => leave(false);

export const destroy = () => leave(true);

async function leave(permanent: boolean) {
  await exclusive(async () => {
    const db = await database();

    if (permanent) {
      const { remote, device, credentials } = await unlock(db);

      await remote.membership(device.id);
      await remote.erase();
      await unlinkDeletedVault(db, credentials.vaultId);
    } else {
      await unlink(db);
    }

    await refresh();
    changed("link");
  });
}

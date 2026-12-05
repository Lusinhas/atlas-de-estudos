import { saveProfile, validName } from "../../../local";
import { unlink, unlock } from "../../../sync";
import { database } from "../local/storage";
import { exclusive } from "../updates/queue";
import { refresh } from "../updates/refresh";
import { changed, displayFor } from "../updates/state";

export const rename = (id: string, label: string) => exclusive(() => manage(id, label));

export const revoke = (id: string) => exclusive(() => manage(id));

async function manage(id: string, label?: string) {
  const db = await database();
  const { remote, device, credentials } = await unlock(db);
  const info = await remote.membership(device.id);

  const target = info.devices.find((entry) => entry.id === id);

  if (!target) {
    throw new Error("Aparelho não conectado ao cofre.");
  }

  if (label === undefined) {
    await remote.removeDevice(id);

    if (id === device.id) {
      await unlink(db, credentials.vaultId);
      await refresh();
      changed("link");

      return;
    }
  } else {
    const profile = {
      id,
      name: validName(label),
      platform: target.platform ?? "",
    };

    await remote.saveDevice(profile);

    if (id === device.id) {
      await saveProfile(db, credentials.vaultId, profile);
    }
  }

  const latest = await remote.information();

  displayFor(latest.vaultId, { devices: latest.devices });
  changed("sync");
}

import { copyRecords } from "../migration";
import type { Device, Profile } from "../storage";
import { committed, database, legacyNotebook, publish, read } from "../storage";

export async function currentProfile(): Promise<Profile | undefined> {
  const db = await database();

  return read(db.transaction("meta").objectStore("meta").get("profile"));
}

export async function privateOwner() {
  return (await currentProfile())?.vaultId ?? "local";
}

export async function deviceFor(name: string): Promise<Device> {
  const db = await database();
  const transaction = db.transaction("meta", "readwrite");
  const done = committed(transaction);
  const meta = transaction.objectStore("meta");
  const previous: Device | undefined = await read(meta.get("device"));
  const device = {
    id: previous?.id ?? crypto.randomUUID(),
    name: name.trim(),
    platform: previous?.platform ?? "Navegador",
  };

  meta.put(device, "device");
  await done;

  return device;
}

export async function selectProfile(profile: Profile, copyLocal: boolean) {
  const legacy = await legacyNotebook(copyLocal ? undefined : profile.vaultId);
  const db = await database();
  const transaction = db.transaction(["records", "meta"], "readwrite");
  const done = committed(transaction);
  const records = transaction.objectStore("records");
  const meta = transaction.objectStore("meta");

  await copyRecords(records, profile, legacy, copyLocal);

  meta.put(profile, "profile");
  await done;
  publish();
}

export async function disconnectProfile() {
  const db = await database();
  const transaction = db.transaction("meta", "readwrite");
  const done = committed(transaction);
  transaction.objectStore("meta").delete("profile");
  await done;
  publish();
}

import { studentId } from "~/features/identity/session/scope";
import type { Device, Profile } from "~/features/notebook/database";
import { notebook, read, transaction } from "~/features/notebook/database";
import { legacyRows, migrate } from "./legacy";

let expectedOwner = "offline";
let opening: Promise<IDBDatabase> | undefined;

export function database() {
  opening ??= initialize().catch((error) => {
    opening = undefined;
    throw error;
  });

  return opening;
}

async function initialize() {
  const db = await notebook();
  db.onversionchange = () => {
    db.close();
    opening = undefined;
  };

  const marker = await read(
    db.transaction("meta").objectStore("meta").get("independent-import"),
  );
  const previous = marker || studentId() ? [] : await legacyRows();
  await transaction(db, ["meta", "records", "archives"], true, async (tx) => {
    const meta = tx.objectStore("meta");

    if (!(await read(meta.get("device")))) {
      const device: Device = {
        id: crypto.randomUUID(),
        name: "Meu aparelho",
        platform: navigator.platform,
      };

      meta.put({ key: "device", value: device });
    }

    if (!marker && !(await read(meta.get("independent-import")))) {
      await migrate(tx, previous, (await state(tx)).owner);
      meta.put({ key: "independent-import", value: true });
    }
  });
  expectedOwner = (await transaction(db, ["meta"], false, state)).owner;

  return db;
}

export async function state(tx: IDBTransaction): Promise<Profile> {
  const rows = await read(tx.objectStore("meta").getAll());
  const values = Object.fromEntries(rows.map(({ key, value }) => [key, value]));

  return {
    ...values,
    owner: values.owner ?? values.vault?.vaultId ?? "offline",
    device: values.device,
  };
}

export async function profile() {
  return transaction(await database(), ["meta"], false, active);
}

export function active(tx: IDBTransaction) {
  return ensureOwner(tx, expectedOwner);
}

export function adoptOwner(owner: string) {
  expectedOwner = owner;
}

export async function ensureOwner(tx: IDBTransaction, owner: string) {
  const current = await state(tx);

  if (current.owner !== owner) {
    throw new Error("O caderno ativo mudou. Reabra esta página.");
  }

  return current;
}

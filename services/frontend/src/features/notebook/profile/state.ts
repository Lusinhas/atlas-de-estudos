import { studentId } from "~/features/identity/session/scope";
import type { Device, Profile } from "~/features/notebook/database";
import { notebook, read, transaction } from "~/features/notebook/database";
import { readOwner } from "~/features/notebook/owner";
import { SessionChanged, SessionRequired } from "./errors";

let opening: { owner: string; db: Promise<IDBDatabase> } | undefined;

export function account() {
  return studentId();
}

export function database() {
  const owner = account();

  if (!owner) {
    return Promise.reject(new SessionRequired());
  }

  if (readOwner() !== owner) {
    close();
    return Promise.reject(new SessionChanged());
  }

  if (opening?.owner !== owner) {
    close();

    const db = initialize().catch((error) => {
      opening = undefined;
      throw error;
    });

    opening = { owner, db };
  }

  return opening.db;
}

function close() {
  const previous = opening;

  opening = undefined;
  void previous?.db.then(
    (db) => db.close(),
    () => undefined,
  );
}

async function initialize() {
  const db = await notebook();
  db.onversionchange = () => {
    db.close();
    opening = undefined;
  };

  await transaction(db, ["meta"], true, async (tx) => {
    const meta = tx.objectStore("meta");

    if (!(await read(meta.get("device")))) {
      meta.put({ key: "device", value: device() });
    }

    meta.delete("vault");
  });

  return db;
}

function device(): Device {
  return { id: crypto.randomUUID(), name: "Este navegador", platform: "" };
}

export async function state(tx: IDBTransaction): Promise<Profile> {
  const rows = await read(tx.objectStore("meta").getAll());
  const values = Object.fromEntries(rows.map(({ key, value }) => [key, value]));

  return { ...values, owner: account() ?? "", device: values.device };
}

export async function profile() {
  return transaction(await database(), ["meta"], false, state);
}

export function active(tx: IDBTransaction) {
  return state(tx);
}

export async function ensureOwner(tx: IDBTransaction, owner: string) {
  const current = await state(tx);

  if (current.owner !== owner) {
    throw new Error("O caderno ativo mudou. Reabra esta página.");
  }

  return current;
}

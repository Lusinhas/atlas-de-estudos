import assert from "node:assert/strict";
import type { MediaBinding } from "@atlas/storage/catalog";

import type { Database } from "../editor";

export interface ScheduledApi {
  scheduled(options: { cron: string; scheduledTime: Date }): Promise<void>;
}

export async function mediaMaintenance(
  api: ScheduledApi,
  db: Database,
  r2: MediaBinding,
) {
  const expired = await stage(db, r2, "0");
  const pending = await stage(db, r2, String(Date.now() + 60 * 60_000));
  const retired = await retire(db, r2);
  const event = { cron: "*/15 * * * *", scheduledTime: new Date() };

  await api.scheduled(event);

  assert.equal(await r2.head(expired), null);
  assert.equal(await r2.head(retired), null);
  assert.ok(await r2.head(pending));

  await put(r2, expired);
  await db.batch([
    db
      .prepare("UPDATE asset_uploads SET next_check_at=0 WHERE location=?")
      .bind(expired),
  ]);
  await api.scheduled(event);

  assert.equal(
    await r2.head(expired),
    null,
    "Uma gravação atrasada é removida ao revisar",
  );
  assert.ok(await r2.head(pending));
}

async function stage(db: Database, r2: MediaBinding, deadline: string) {
  const id = crypto.randomUUID();
  const location = `@atlas/upload/${id}`;
  await db.batch([
    db
      .prepare("INSERT INTO asset_uploads(location,key,next_check_at) VALUES(?,?,?)")
      .bind(location, `media/manutencao-${id}.pdf`, deadline),
  ]);
  await put(r2, location);

  return location;
}

async function retire(db: Database, r2: MediaBinding) {
  const id = crypto.randomUUID();
  const key = `media/retirada-${id}.pdf`;
  await db.batch([
    db
      .prepare(
        "INSERT INTO asset_generations(key,location,retired,asset_id) VALUES(?,?,?,?)",
      )
      .bind(key, key, key, id),
  ]);
  await put(r2, key);

  return key;
}

async function put(r2: MediaBinding, location: string) {
  const object = await r2.put(location, new Uint8Array([1, 2, 3]), {});

  assert.equal(object?.size, 3);
}

import type { Miniflare } from "miniflare";
import {
  drawing,
  figure,
  strategy,
  training,
  writing,
} from "~/platform/fixtures/material";
import { examRows } from "./exams";
import { editor, lesson } from "./ids";
import { studyRows } from "./study";

interface Bindings {
  MEDIA: { put(key: string, value: string): Promise<unknown> };
}

export async function seed(host: Miniflare) {
  const db = await host.getD1Database("DB", "atlas-backend");
  const timestamp = "2026-01-12T10:00:00Z";

  await db.batch([...studyRows(db, timestamp), ...examRows(db, timestamp)]);
  await material(host, timestamp, lesson);
}

export async function seedEditor(host: Miniflare, password: string) {
  const db = await host.getD1Database("DB", "atlas-backend");
  const hash = await Bun.password.hash(password, {
    algorithm: "argon2id",
    memoryCost: 19456,
    timeCost: 2,
  });
  await db
    .prepare(`
      INSERT INTO admin_users (id, username, password_hash, created_at)
        VALUES (?, ?, ?, ?)
    `)
    .bind(crypto.randomUUID(), editor, hash, "2026-01-12T10:00:00Z")
    .run();
}

async function material(host: Miniflare, date: string, lesson: string) {
  const db = await host.getD1Database("DB", "atlas-backend");
  const { MEDIA } = await host.getBindings<Bindings>("atlas-backend");
  await MEDIA.put(figure, drawing);

  await db.batch([
    ...writing(db, date),
    ...training(db, date, lesson),
    ...strategy(db, date),
  ]);
}

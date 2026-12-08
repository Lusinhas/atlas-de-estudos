import { createHash, randomBytes } from "node:crypto";

import type { BrowserContext, Page } from "@playwright/test";
import { fixture } from "~/platform/hosting";

export type Site = Awaited<ReturnType<typeof notebookSite>>;

export interface Record {
  collection: string;
  recordId: string;
  value: { [key: string]: unknown };
  updatedAt?: string;
}

export async function notebookSite(accessRequired = false) {
  const site = await fixture(0, true, accessRequired);
  const address = new URL(site.origin);
  address.hostname = "localhost";

  return { origin: address.origin, host: site.host, close: site.close };
}

export async function student(site: Site) {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const id = crypto.randomUUID();
  const token = randomBytes(32).toString("hex");
  const digest = createHash("sha256").update(token).digest("hex");

  await db.batch([
    db
      .prepare(`INSERT INTO student_users(id,email,password_hash,email_verified)
        VALUES(?,?,?,1)`)
      .bind(id, `${id}@example.invalid`, "x"),
    db
      .prepare(`INSERT INTO student_sessions(token_hash,student_id,level,expires_at)
        VALUES(?,?,'full',unixepoch()+3600)`)
      .bind(digest, id),
  ]);

  return { id, token };
}

export async function enter(context: BrowserContext, site: Site, token: string) {
  await context.addCookies([
    { name: "atlas_student_session", value: token, url: site.origin },
  ]);
}

export async function seed(page: Page, records: Record[], name?: string) {
  await page.evaluate(
    async ({ records, name }) => {
      const owner = document.documentElement.dataset.student;
      const open = indexedDB.open(name ?? `atlas-vivo:student:${owner}`, 2);
      open.onupgradeneeded = () => {
        const db = open.result;
        const records = db.createObjectStore("records", {
          keyPath: ["collection", "recordId"],
        });
        const archives = db.createObjectStore("archives", {
          keyPath: ["owner", "collection", "recordId"],
        });

        records.createIndex("by-collection", "collection");
        archives.createIndex("owner", "owner");
        db.createObjectStore("meta", { keyPath: "key" });
      };
      const store = await new Promise<IDBDatabase>((resolve, reject) => {
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      });
      const tx = store.transaction("records", "readwrite");

      for (const row of records) {
        tx.objectStore("records").put({
          deviceId: "teste",
          updatedAt: new Date().toISOString(),
          deletedAt: null,
          dirty: true,
          version: 1,
          baseVersion: 0,
          ...row,
        });
      }

      await new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(tx.error);
      });
      store.close();
    },
    { records, name },
  );
}

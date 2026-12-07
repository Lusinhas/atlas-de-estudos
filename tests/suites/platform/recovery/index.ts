import { expect } from "bun:test";
import { createHash } from "node:crypto";

import type { exportArchive } from "./archive";
import type { Session } from "./session";

type Archive = Awaited<ReturnType<typeof exportArchive>>;
type Digests = Record<string, string>;

export const fixtureTotals = {
  institutions: 1,
  assets: 1,
  areas: 2,
  subjects: 1,
  courses: 2,
  modules: 2,
  exams: 1,
  questions: 1,
  lessons: 2,
  course_lessons: 1,
  lesson_studies: 2,
  essays: 1,
  essay_models: 1,
  essay_repertoires: 1,
  training_tracks: 1,
  training_stages: 1,
  training_items: 1,
};

export async function inventory(archive: Archive, session: Session) {
  const rows = new Map<string, unknown[]>();
  const media: Digests = {};

  for (const volume of archive.volumes) {
    rows.set(volume.section, [...(rows.get(volume.section) ?? []), ...volume.rows]);

    for (const [path, file] of volume.media) {
      expect(media[path]).toBeUndefined();
      const response = await session.request(`/api/assets/${path.slice(6)}`);
      expect(response.status, path).toBe(200);
      const archived = sha256(Buffer.from(await file.arrayBuffer()));
      expect(sha256(Buffer.from(await response.arrayBuffer())), path).toBe(archived);

      media[path] = archived;
    }
  }

  const contents = Object.fromEntries(
    [...rows].map(([section, values]) => [section, sha256(canonical(values))]),
  );
  return { totals: archive.plan.totals, contents, media };
}

export function verify(
  expected: Awaited<ReturnType<typeof inventory>>,
  actual: Awaited<ReturnType<typeof inventory>>,
) {
  for (const field of ["totals", "contents", "media"] as const) {
    for (const key of new Set([
      ...Object.keys(expected[field]),
      ...Object.keys(actual[field]),
    ])) {
      if (expected[field][key] !== actual[field][key]) {
        throw new Error(`Acervo divergente em ${field}/${key}`);
      }
    }
  }
}

function sha256(value: string | Buffer) {
  return createHash("sha256").update(value).digest("hex");
}

function canonical(value: unknown): string {
  return JSON.stringify(value, (_, entry: unknown) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return entry;
    }

    return Object.fromEntries(
      Object.entries(entry).sort(([a], [b]) => a.localeCompare(b)),
    );
  });
}

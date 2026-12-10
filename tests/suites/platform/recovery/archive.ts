import { expect } from "bun:test";

import { json, planPath, type Session } from "./session";

interface Plan {
  format: string;
  version: number;
  revision: string;
  totals: Record<string, number>;
  parts: Part[];
}

interface Part {
  section: string;
  number: number;
  filename: string;
  count: number;
  uncompressedBytes: number;
  url: string;
}

export async function exportArchive(session: Session) {
  const plan = await json<Plan>(await session.request(planPath));
  const volumes: Awaited<ReturnType<typeof download>>[] = [];
  const totals: Record<string, number> = {};

  expect(plan).toMatchObject({ format: "atlas-package", version: 1 });
  expect(plan.revision).toBeTruthy();

  for (const [index, part] of plan.parts.entries()) {
    expect(part.number).toBe(index + 1);
    expect(part.count).toBeGreaterThan(0);
    expect(part.filename).toBe(
      `atlas-${String(part.number).padStart(5, "0")}-${part.section}.tar.gz`,
    );

    volumes.push(await download(session, plan.revision, part));
    totals[part.section] = (totals[part.section] ?? 0) + part.count;
  }

  expect(totals).toEqual(plan.totals);
  return { plan, volumes };
}

async function download(session: Session, revision: string, part: Part) {
  const response = await session.request(part.url);
  expect(response.status, part.filename).toBe(200);
  expect(response.headers.get("content-disposition")).toContain(part.filename);
  expect(response.headers.get("content-type")).toBe("application/gzip");

  const file = await response.blob();
  const bytes = new Uint8Array(await file.arrayBuffer());
  expect(Bun.gunzipSync(bytes).byteLength).toBe(part.uncompressedBytes);

  const members = await new Bun.Archive(bytes).files();
  const content = `content/${part.section}.json`;
  expect(await members.get("manifest.json")?.json()).toEqual({
    format: "atlas-package",
    version: 1,
    files: { [part.section]: content },
    volume: { revision, number: part.number, section: part.section },
  });

  const rows: unknown[] = await members.get(content)?.json();
  expect(rows).toHaveLength(part.count);
  members.delete("manifest.json");
  members.delete(content);
  expect([...members.keys()].every((path) => path.startsWith("media/"))).toBe(true);
  expect(members.size).toBe(part.section === "assets" ? part.count : 0);

  return { ...part, file, rows, media: members };
}

export async function importVolume(
  destination: Session,
  volume: Awaited<ReturnType<typeof exportArchive>>["volumes"][number],
  revision: string,
) {
  const response = await destination.upload(volume.filename, volume.file);
  expect(await json(response)).toEqual({
    ok: true,
    revision,
    imported: { [volume.section]: volume.count },
    createdAreas: [],
    createdCourses: [],
    createdModules: [],
    draftLessons: 0,
  });
}

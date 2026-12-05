import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";

import { type Client, json } from "../scenarios/protocol/index.ts";
import type { RecordHeaders } from "./records.ts";

type Part = { bytes: number; filename: string; url: string };

export async function transfer(api: Client, headers: RecordHeaders) {
  const plan = await json<{ parts: Part[] }>(
    await api("/api/admin/export/plan?types=exams,questions,assets", { headers }),
  );
  assert.ok(plan.parts.length >= 3);
  const archives = [];

  for (const part of plan.parts) {
    const volume = await api(part.url, { headers });
    assert.equal(volume.status, 200);
    const archive = await volume.blob();
    const decoded = gunzipSync(Buffer.from(await archive.arrayBuffer()));
    assert.equal(decoded.length, part.bytes);

    archives.push([part.filename, archive] as const);
  }

  for (const [name, archive] of archives) {
    const body = new FormData();
    body.set("file", archive, name);

    const restored = await api("/api/admin/import", { method: "POST", headers, body });
    await json<{ report: object }>(restored);
  }
}

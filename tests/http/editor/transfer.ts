import assert from "node:assert/strict";
import { gunzipSync } from "node:zlib";

import { type Client, json } from "../client.ts";
import type { RecordHeaders } from "./records.ts";

const legacyLessonEdits =
  "H4sIABisE2sC/+3SsU7DMBAGYD+K5blGSRsxsDOwsDEhhiNxE4NjV75LUVX13etELQMTCyz9v+XO51/nxSNFv3Usdx+covobVXHfNEstftZqs66/+2VeV02zVrpS/2BioVyeV7fpaLYpjyTmQRuSQGx31H5S78xKm73L7FMsd3U5Bcfljzx2Xvgy8ZHFyyQlM49ej8Z386LgemoP1s1Ry0OaQmdjEvuVvSyLOUz9r4KRRjcHX2I7UOxdp98P2o+7lGXZM5Tm+Zp5Mqe3kwIAAAAAAAAAAAAAAAAAAAAAALgNZ4+gn80AKAAA";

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

  const body = new FormData();
  body.set(
    "file",
    new Blob([Buffer.from(legacyLessonEdits, "base64")], { type: "application/gzip" }),
    "legacy-lesson-edits.tar.gz",
  );

  const rejected = await json<{ error: { code: string } }>(
    await api("/api/admin/import", { method: "POST", headers, body }),
    400,
  );
  assert.equal(rejected.error.code, "LEGACY_LESSON_EDITS");

  const catalog = await json<{ items: { slug: string }[] }>(
    await api("/api/institutions"),
  );
  assert.ok(
    !catalog.items.some(({ slug }) => slug === "legacy-edits-should-not-write"),
  );
}

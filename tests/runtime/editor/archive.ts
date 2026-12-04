import assert from "node:assert/strict";

import { origin } from "../../index";
import type { Service } from "../checks";

interface Part {
  section: string;
  number: number;
  count: number;
  bytes: number;
  filename: string;
  url: string;
}

export async function archive(guest: Service, editor: Service) {
  const endpoint = origin + "/api/admin/export/plan?types=questions";
  const denied = await guest.fetch(endpoint);
  assert.equal(denied.status, 401);
  await denied.body?.cancel();
  const response = await editor.fetch(endpoint);
  assert.equal(response.status, 200);
  const plan = await response.json();
  const parts: Part[] = plan.parts;
  assert.ok(parts.length > 0);
  assert.equal(
    parts.reduce((total, part) => total + part.count, 0),
    4,
  );

  for (const [index, part] of parts.entries()) {
    assert.equal(part.section, "questions");
    assert.equal(part.number, index + 1);
    assert.match(part.filename, /\.tar\.gz$/);
    const url = new URL(part.url, origin);
    assert.equal(url.origin, origin);
    const file = await editor.fetch(url.href);
    assert.equal(file.status, 200);
    assert.match(file.headers.get("cache-control") ?? "", /no-store/);
    const bytes = new Uint8Array(await file.arrayBuffer());
    assert.deepEqual(Array.from(bytes.slice(0, 2)), [31, 139]);
    assert.ok(part.bytes > 0 && part.bytes <= 32 * 1024 * 1024);
  }
}

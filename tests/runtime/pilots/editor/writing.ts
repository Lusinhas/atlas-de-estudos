import assert from "node:assert/strict";
import type { Service } from "../../checks";
import { post } from "./account";

export async function writing(
  site: Service,
  institutionId: string,
  headers: HeadersInit,
) {
  const ids: string[] = [];

  for (const year of [2025, 2026]) {
    const response = await post(
      site,
      "/admin/essays",
      {
        institutionId,
        year,
        slug: `prova-enem-${year}-regular-redacao-1`,
        title: `Oficina de teste ${year}`,
        theme: "Vida na cidade",
        context: [],
        metadata: { transcription: { status: "verified" } },
      },
      headers,
    );
    assert.equal(response.status, 201);
    const { essay } = await response.json();
    assert.equal(typeof essay.id, "string");
    ids.push(essay.id);
  }

  return ids;
}

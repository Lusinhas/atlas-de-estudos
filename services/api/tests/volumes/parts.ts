import { z } from "zod";
import { untar } from "../../src/admin/transfer/archive/tar";
import { type Client, confirm } from "../fixtures";
import { restoreSubjects } from "./fixture";

const part = z.object({
  number: z.int().positive(),
  section: z.string(),
  filename: z.string(),
  count: z.int().positive(),
  bytes: z.int().positive(),
  url: z.string(),
});

export const planSchema = z.object({
  version: z.literal(1),
  revision: z.string(),
  totals: z.record(z.string(), z.int().nonnegative()),
  parts: part.array(),
});

export async function parts(client: Client, plan: z.infer<typeof planSchema>) {
  const archives = [];
  const seen = new Map<string, Set<string>>();

  for (const [index, part] of plan.parts.entries()) {
    confirm(
      part.number === index + 1 && part.bytes < 32 * 1024 * 1024,
      "Número e limite TAR",
    );
    const response = await client.call(part.url.slice(5));
    confirm(
      response.ok && response.headers.get("cache-control")?.includes("private"),
      "Volume autenticado e privado",
    );
    const blob = await response.blob();
    const raw = await new Response(
      blob.stream().pipeThrough(new DecompressionStream("gzip")),
    ).arrayBuffer();
    const files = untar(new Uint8Array(raw));
    confirm(
      raw.byteLength === part.bytes && files.keys().next().value === "manifest.json",
      "Tamanho exato e primeira entrada do TAR",
    );
    const rows: { id: string }[] = JSON.parse(
      new TextDecoder().decode(files.get(`content/${part.section}.json`)),
    );
    const ids = seen.get(part.section) ?? new Set<string>();
    confirm(rows.length === part.count, "Quantidade do volume");

    for (const row of rows) {
      confirm(!ids.has(row.id), "Identidade exportada uma vez");
      ids.add(row.id);
    }

    seen.set(part.section, ids);
    archives.push({ part, blob });
  }

  for (const [section, total] of Object.entries(plan.totals)) {
    confirm((seen.get(section)?.size ?? 0) === total, "Cobertura de cada seção");
  }

  return archives;
}

export async function subjectHierarchy(client: Client) {
  const subject = (slug: string, parentId: string | null = null) => ({
    id: crypto.randomUUID(),
    slug,
    parentId,
    name: "Física",
    area: "natureza",
    position: 0,
    createdAt: "2026-01-01T00:00:00Z",
  });
  const root = subject("fisica");
  const child = subject("ondas", root.id);
  const plan = "admin/export/plan?types=subjects";

  await restoreSubjects(client, [root], 200);
  await restoreSubjects(client, [child], 200);
  const before = await client.read(planSchema, plan);
  const moved = { ...root, parentId: child.id };
  await restoreSubjects(client, [moved, subject("movimento")], 409);
  const after = await client.read(planSchema, plan);
  confirm(
    after.revision === before.revision &&
      after.totals.subjects === before.totals.subjects,
    "O lote inteiro é revertido",
  );

  await restoreSubjects(client, [{ ...child, parentId: null }], 200);
  await restoreSubjects(client, [moved], 200);
  const parent = client.env.DB.prepare("SELECT parent_id FROM subjects WHERE id=?");
  confirm(
    (await parent.bind(root.id).first("parent_id")) === child.id,
    "Reordenação legítima",
  );
}

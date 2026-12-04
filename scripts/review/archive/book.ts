import { createHash } from "node:crypto";
import { join } from "node:path";
import { z } from "zod";
import { fingerprint } from "../../extract/archive/cache";
import type { Job } from "../../extract/command";
import { evidence, extracted } from "./schema";

const hash = z.string().regex(/^[a-f0-9]{64}$/u);
const pointer = z.object({
  id: z.string(),
  directory: z.string().regex(/^run-[a-zA-Z0-9_-]+$/u),
  revision: z.string(),
});
const manifest = z.object({
  id: z.string(),
  revision: z.string(),
  pdfSha256: hash,
  keySha256: hash.nullish(),
  missing: z.array(z.number()),
  files: z.record(z.string(), hash),
});

export async function readBook(job: Job, runs: string) {
  const folder = join(runs, job.id);
  const head = pointer.parse(await Bun.file(join(folder, "latest.json")).json());
  const directory = join(folder, head.directory);
  const data = manifest.parse(await Bun.file(join(directory, "manifest.json")).json());

  if (head.id !== job.id || data.id !== head.id || data.revision !== head.revision) {
    throw new Error(`Extração divergente para ${job.id}`);
  }

  const [records, layout] = await Promise.all([
    checked(directory, "questions.ndjson", data.files),
    checked(directory, "evidence.json", data.files),
  ]);
  const questions = records
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => extracted.parse(JSON.parse(line)));
  const proof = evidence.parse(JSON.parse(layout));

  const images = new Map(
    proof.images.flatMap(({ image }) =>
      image ? [[image.filename, image.sha256] as const] : [],
    ),
  );

  for (const [name, expected] of images) {
    const path = join(directory, "media", name);

    if (
      name !== expected.slice(0, 24) + ".webp" ||
      data.files["media/" + name] !== expected ||
      (await fingerprint(path)) !== expected
    ) {
      throw new Error(`Imagem da extração divergente: ${path}`);
    }
  }

  return { job, directory, ...data, questions, proof };
}

async function checked(dir: string, name: string, hashes: Record<string, string>) {
  const raw = await Bun.file(join(dir, name)).bytes();

  if (createHash("sha256").update(raw).digest("hex") !== hashes[name]) {
    throw new Error(`Arquivo de extração divergente: ${join(dir, name)}`);
  }

  return new TextDecoder().decode(raw);
}

export type Book = Awaited<ReturnType<typeof readBook>>;

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { ContentBlock } from "@atlas/core";
import type { Deployment } from "../fixtures";
import { isolatedCatalog } from "../history/catalog";
import { external } from "../history/source";

const block = (text: string): ContentBlock[] => [
  { type: "paragraph", role: "body", text },
];

export function scenario(job: Deployment) {
  const sample = external(job, true);
  const cwd = isolatedCatalog(job, sample);
  const path = join(cwd, "services/api/data/transcripts/sample.json");
  const raw = { ...sample.proposed, title: "Resolução do acervo" };
  const body = (label: string) => ({
    ...sample.review.before,
    statement: block(label),
    choices: sample.review.before.choices.map((choice, index) => ({
      ...choice,
      content: index === 0 ? block(label) : choice.content,
    })),
  });
  const previous = {
    body: body(String.raw`Introdu\u00e7\u00e3o`),
    solution: { ...sample.proposed, steps: block(String.raw`Resolu\u00e7\u00e3o`) },
  };
  const review = {
    ...sample.review,
    original: body("Introdução"),
    solution: {
      before: raw,
      original: { ...sample.proposed, steps: block("Resolução") },
    },
    previous,
  };
  const question = job.archive.questions[0];

  if (!question) {
    throw new Error("Falta a questão de teste.");
  }

  question.solution = raw;
  writeFileSync(path, JSON.stringify([review]));

  return { cwd, path, review, question, external: sample.older };
}

export function generate(job: Deployment, cwd: string, full = false) {
  const mode = full ? ["d1", "--editions"] : ["editions"];

  return Bun.spawnSync({
    cwd,
    env: { ...process.env, CONTENT_SOURCE: job.archive.root },
    cmd: [
      process.execPath,
      "scripts/deploy/index.ts",
      ...mode,
      "--file-only",
      "--local",
      "--config",
      join(job.root, "wrangler.json"),
      "--out",
      job.out,
    ],
  });
}

export function incremental(job: Deployment, cwd: string) {
  const result = generate(job, cwd);

  if (result.exitCode) {
    throw new Error(result.stderr.toString());
  }

  return readFileSync(join(job.out, "editions.sql"), "utf8");
}

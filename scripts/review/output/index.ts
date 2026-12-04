import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { basename, join } from "node:path";
import { atomic } from "../../extract/archive/cache";
import type { Job } from "../../extract/command";
import { catalogs, readBook } from "../archive";
import { Passages } from "../content";
import { graphics } from "../graphics";
import { escapeHtml, html } from "./html";
import { entry } from "./queue";

export async function review(jobs: Job[], runs: string, out: string) {
  const sources = await catalogs(jobs);
  await mkdir(out, { recursive: true });
  const version = await mkdtemp(join(out, "run-"));
  const passages = new Passages();
  const writer = Bun.file(join(version, "questions.ndjson")).writer();
  const summaries = [];

  try {
    for (const job of jobs) {
      const book = await readBook(job, runs);
      const records = job.catalog && sources.get(job.catalog);
      const gallery = await graphics(book, runs, out, version);
      let author = 0;

      for (const row of book.questions) {
        const previous =
          records && row.sourceKey ? records.get(row.sourceKey) : undefined;
        const source =
          previous && [job.id, ...job.aliases].includes(previous.examSourceKey)
            ? previous
            : undefined;
        const work = entry(row, book, source, passages);
        writer.write(JSON.stringify(work) + "\n");
        author += Number(work.route === "autoria");
      }

      summaries.push({
        id: job.id,
        questions: book.questions.length,
        author,
        missing: book.missing,
        ...gallery,
      });
    }

    await writer.end();
    await finish(version, summaries, passages);
    const directory = basename(version);
    const summary = {
      directory,
      books: jobs.length,
      questions: summaries.reduce((n, s) => n + s.questions, 0),
      author: summaries.reduce((n, s) => n + s.author, 0),
      distinctPassages: passages.items.size,
      passageUses: passages.references,
      picturePages: summaries.reduce((n, s) => n + s.pages, 0),
      rendered: summaries.reduce((n, s) => n + s.rendered, 0),
    };
    await atomic(join(out, "latest.json"), JSON.stringify(summary));

    return summary;
  } catch (error) {
    await writer.end();
    await rm(version, { recursive: true, force: true });
    throw error;
  }
}

type Report = Awaited<ReturnType<typeof graphics>> & {
  id: string;
  questions: number;
  author: number;
  missing: number[];
};

async function finish(dir: string, books: Report[], texts: Passages) {
  const links = books
    .map(
      (b) =>
        `<li><a href="${escapeHtml(b.name)}">${escapeHtml(b.id)}</a> · ${b.questions} questões</li>`,
    )
    .join("");
  const all = Array.from(texts.rows(), (r) => JSON.stringify(r) + "\n");

  await Promise.all([
    Bun.write(join(dir, "books.json"), JSON.stringify(books)),
    Bun.write(join(dir, "passages.ndjson"), all.join("")),
    Bun.write(
      join(dir, "index.html"),
      html("Conferência dos cadernos", `<ul>${links}</ul>`),
    ),
  ]);
}

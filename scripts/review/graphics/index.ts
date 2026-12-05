import { createHash } from "node:crypto";
import { join } from "node:path";
import { fingerprint } from "../../extract/archive/cache";
import { online } from "../../extract/archive/source";
import type { Book, Graphic } from "../archive";
import { html } from "../output/html";
import { PageCache } from "./cache";
import { sheet } from "./sheet";

export async function graphics(book: Book, runs: string, out: string, version: string) {
  const pdf = online(book.job.pdf)
    ? join(runs, ".cache", "documents", book.pdfSha256 + ".pdf")
    : book.job.pdf;

  if (book.job.key) {
    const key = online(book.job.key)
      ? join(runs, ".cache", "documents", book.keySha256 + ".pdf")
      : book.job.key;

    if (!book.keySha256 || (await fingerprint(key)) !== book.keySha256) {
      throw new Error(`O gabarito mudou desde a extração: ${book.job.id}`);
    }
  } else if (book.keySha256) {
    throw new Error(`Informe o gabarito usado na extração de ${book.job.id}.`);
  }

  const bytes = await Bun.file(pdf).bytes();

  if (createHash("sha256").update(bytes).digest("hex") !== book.pdfSha256) {
    throw new Error(`O PDF mudou desde a extração: ${book.job.id}`);
  }

  const pages = new Map<number, Graphic[]>();

  for (const { pages: numbers } of book.questions) {
    for (const number of numbers) {
      pages.set(number, []);
    }
  }

  for (const graphic of book.proof.images) {
    pages.get(graphic.page)?.push(graphic);
  }

  const cache = new PageCache(bytes, out, book.pdfSha256);
  const drawings = [];
  const warnings = [];

  try {
    for (const [n, regions] of [...pages].sort(([a], [b]) => a - b)) {
      if (!regions.length) {
        continue;
      }

      const { picture, geometry } = await cache.page(n);
      const page = sheet(book, n, regions, geometry, picture, pdf, version);

      drawings.push(page.html);
      warnings.push(...page.warnings);
    }
  } finally {
    cache.close();
  }

  const name = `book-${book.job.id}.html`;
  await Bun.write(join(version, name), html(book.job.id, drawings.join("")));

  return { name, warnings, pages: drawings.length, rendered: cache.rendered };
}

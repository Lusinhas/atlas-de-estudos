import mupdf, { type Document } from "mupdf";
import type { Page } from "../model";
import { type Region, render } from "./images";
import { extract, recognize } from "./reading";

export type { Picture, Region } from "./images";

export async function pdfPages(path: string, ocr?: string, key = false) {
  return withDocument(path, async (doc) => {
    const pages: Page[] = [];

    for (let i = 0; i < doc.countPages(); i++) {
      const page = doc.loadPage(i);

      try {
        const record = extract(page, i + 1);
        const characters = record.lines.reduce((n, l) => n + l.text.length, 0);
        record.scan =
          record.graphics.some(
            ([x, y, r, b]) => (r - x) * (b - y) > 0.72 * record.width * record.height,
          ) && characters < 100;

        if (ocr && ((!record.lines.length && record.graphics.length) || record.scan)) {
          await recognize(record, page, ocr, key);
        }

        pages.push(record);
      } finally {
        page.destroy();
      }
    }

    return pages;
  });
}

export function pictures(file: string, regions: Region[], directory: string) {
  if (!regions.length) {
    return Promise.resolve([]);
  }

  return withDocument(file, (doc) => render(doc, regions, directory));
}

async function withDocument<T>(path: string, operation: (doc: Document) => Promise<T>) {
  const doc = mupdf.Document.openDocument(
    await Bun.file(path).arrayBuffer(),
    "application/pdf",
  );

  try {
    if (doc.needsPassword()) {
      throw new Error("O PDF exige uma senha para leitura.");
    }

    return await operation(doc);
  } finally {
    doc.destroy();
  }
}

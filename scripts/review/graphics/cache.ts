import { randomUUID } from "node:crypto";
import { mkdir, rename, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import mupdf, { type Document, type Page, type Rect } from "mupdf";
import sharp from "sharp";
import { atomic } from "../../extract/archive/cache";
import { extract } from "../../extract/pdf/reading";

sharp.concurrency(1);

export interface Geometry {
  bounds: Rect;
  lines: { box: Rect; text: string }[];
}

export class PageCache {
  private document?: Document;
  rendered = 0;

  constructor(
    private readonly data: Uint8Array,
    private readonly directory: string,
    private readonly hash: string,
  ) {}

  async page(number: number) {
    const base = join(this.directory, "pages", `v1-${this.hash}`, String(number));
    const picture = base + ".webp";
    const stored = Bun.file(base + ".json");

    if ((await stored.exists()) && (await Bun.file(picture).exists())) {
      return { picture, geometry: (await stored.json()) as Geometry };
    }

    this.document ??= mupdf.Document.openDocument(this.data, "application/pdf");
    const page = this.document.loadPage(number - 1);

    try {
      const bounds = page.getBounds();
      const { lines } = extract(page, number);
      const geometry = { bounds, lines: lines.map(({ box, text }) => ({ box, text })) };

      await mkdir(dirname(base), { recursive: true });
      await preview(page, bounds, picture);
      await atomic(base + ".json", JSON.stringify(geometry));
      this.rendered++;

      return { picture, geometry };
    } finally {
      page.destroy();
    }
  }

  close() {
    this.document?.destroy();
  }
}

async function preview(page: Page, bounds: Rect, file: string) {
  const scale = Math.min(1.5, 900 / Math.max(bounds[2] - bounds[0], 1));
  const pixmap = page.toPixmap(
    mupdf.Matrix.scale(scale, scale),
    mupdf.ColorSpace.DeviceRGB,
    false,
    false,
  );
  const tmp = `${file}.${randomUUID()}.tmp`;

  try {
    await sharp(Buffer.from(pixmap.asPNG()))
      .webp({ quality: 80, effort: 1 })
      .toFile(tmp);
    await rename(tmp, file);
  } finally {
    pixmap.destroy();
    await rm(tmp, { force: true });
  }
}

import { readdir } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { absent } from "../../archive/cache";
import type { Picture } from "../images";
import { restoreFile } from "./media";
import { readReceipt, writeReceipt } from "./receipt";

export class CropCache {
  private readonly directory: string;

  constructor(
    private readonly base: string,
    private readonly paper: string,
    private readonly reader: string,
  ) {
    this.directory = join(base, ".cache", "crops", paper, reader);
  }

  async restore(wanted: Set<string>, target: string) {
    const pictures = new Map<string, Picture>();
    let names: string[];

    try {
      names = await readdir(this.directory);
    } catch (error) {
      if (!absent(error)) {
        throw error;
      }

      return pictures;
    }

    for (const name of names) {
      const receipt = await readReceipt(this.directory, name, this.paper, this.reader);

      if (!receipt) {
        continue;
      }

      const source = join(this.base, receipt.book, receipt.run, "media");

      for (const [region, image] of receipt.entries) {
        if (
          wanted.has(region) &&
          !pictures.has(region) &&
          (await restoreFile(source, target, image))
        ) {
          pictures.set(region, image);
        }
      }

      if (pictures.size === wanted.size) {
        break;
      }
    }

    return pictures;
  }

  async store(entries: Map<string, Picture>, target: string) {
    const run = dirname(target);
    await writeReceipt(this.directory, {
      book: basename(dirname(run)),
      run: basename(run),
      paper: this.paper,
      reader: this.reader,
      entries: [...entries],
    });
  }
}

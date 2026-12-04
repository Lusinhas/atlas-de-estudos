import { expect, test } from "bun:test";

import { saveVolume } from "../../src/pages/editor/archives/files/writer";
import { VolumeProgress } from "../../src/pages/editor/archives/progress/ledger";
import { intercept } from "../render/requests";
import { part } from "./index";

class Disk {
  file?: File;

  async getFileHandle(name: string, options?: { create: boolean }) {
    if (!this.file && !options?.create) {
      throw new DOMException(name, "NotFoundError");
    }

    return {
      getFile: async () => this.file,
      createWritable: async () => {
        const blocks: BlobPart[] = [];

        return new WritableStream<Uint8Array<ArrayBuffer>>({
          write: (chunk) => {
            blocks.push(chunk);
          },
          close: () => {
            this.file = new File(blocks, name, { lastModified: 5 });
          },
        });
      },
    };
  }
}

test("a missing R2 response never marks a file as saved and retry writes exactly once", async () => {
  const disk = new Disk();
  const folder = disk as unknown as FileSystemDirectoryHandle;
  const ledger = new VolumeProgress("revision-a");
  const signal = new AbortController().signal;
  const bytes = new Uint8Array(Bun.gzipSync(new Uint8Array(part.bytes).fill(85)));
  let missing = true;
  const fetcher = intercept(async () =>
    missing
      ? Response.json({ error: "Objeto indisponível" }, { status: 502 })
      : new Response(bytes, { headers: { "content-type": "application/gzip" } }),
  );

  try {
    await expect(saveVolume(folder, part, ledger, signal)).rejects.toThrow();
    expect(ledger.confirmed.size).toBe(0);
    expect(disk.file).toBeUndefined();

    missing = false;
    await saveVolume(folder, part, ledger, signal);
    await saveVolume(folder, part, ledger, signal);

    expect(disk.file?.size).toBe(bytes.length);
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect([...ledger.confirmed]).toEqual([1]);

    disk.file = new File([new Uint8Array(bytes.length)], part.filename, {
      lastModified: 5,
    });
    await expect(saveVolume(folder, part, ledger, signal)).rejects.toThrow(
      "outro arquivo",
    );
    expect(fetcher).toHaveBeenCalledTimes(2);
  } finally {
    fetcher.mockRestore();
  }
});

import { type ArchivePart, downloadPart } from "@atlas/authoring";
import { verifiedFile } from "../files/body";
import { TarBatch } from "./tar";

export class BatchDownload {
  private readonly archive = new TarBatch();
  private completed = 0;

  constructor(private readonly parts: readonly ArchivePart[]) {}

  async prepare(
    signal: AbortSignal,
    started: (part: ArchivePart, position: number) => void,
  ) {
    for (const part of this.parts.slice(this.completed)) {
      signal.throwIfAborted();
      started(part, this.completed + 1);

      const response = await downloadPart(part, { signal });
      const file = await verifiedFile(response, part.bytes);
      signal.throwIfAborted();

      this.archive.add(part.filename, file);
      this.completed += 1;
    }

    return this.archive.finish();
  }
}

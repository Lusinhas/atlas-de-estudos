import { createHash } from "node:crypto";
import type { ContentBlock } from "@atlas/core";

type Passage = { blocks: ContentBlock[]; readers: Set<string> };

export class Passages {
  readonly items = new Map<string, Passage>();
  references = 0;

  link(blocks: ContentBlock[], reader: string) {
    if (!blocks.length) {
      return null;
    }

    const encoded = JSON.stringify(blocks);
    const id = createHash("sha256").update(encoded).digest("hex");
    const record = this.items.get(id) ?? { blocks, readers: new Set() };

    if (!record.readers.has(reader)) {
      record.readers.add(reader);
      this.references++;
    }

    this.items.set(id, record);

    return id;
  }

  *lines() {
    for (const [id, { blocks, readers }] of this.items) {
      yield JSON.stringify({ id, blocks, readers: [...readers] }) + "\n";
    }
  }
}

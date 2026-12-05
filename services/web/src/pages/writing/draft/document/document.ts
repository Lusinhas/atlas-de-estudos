import { EntryConflict, type EntryRevision } from "@atlas/notebook";

import { DraftBuffer } from "./buffer";
import { DraftOwnerChanged, type DraftStore, entryText } from "./storage";

export class DraftDocument {
  readonly buffer: DraftBuffer;
  private base?: EntryRevision;
  private sequence = 0;

  constructor(
    field: Pick<HTMLTextAreaElement, "value">,
    private readonly store: DraftStore,
  ) {
    this.buffer = new DraftBuffer(field);
  }

  async open() {
    const sequence = ++this.sequence;
    const revision = await this.store.read();

    if (sequence !== this.sequence) {
      return;
    }

    if (this.base && this.buffer.changed && this.base.owner !== revision.owner) {
      throw new DraftOwnerChanged();
    }

    this.base = revision;

    return this.buffer.open(entryText(revision.entry));
  }

  async observe() {
    const sequence = ++this.sequence;
    const base = this.base;
    const revision = await this.store.read();

    if (sequence !== this.sequence || !base || base.token === revision.token) {
      return;
    }

    const editing = this.buffer.changed;

    if (editing && base.owner !== revision.owner) {
      throw new DraftOwnerChanged();
    }

    this.buffer.observe(entryText(revision.entry));
    this.base = revision;

    return editing && this.buffer.changed;
  }

  async save(text: string) {
    const base = this.base;
    this.invalidate();

    if (!base) {
      throw new Error("O caderno precisa ser carregado.");
    }

    let revision: EntryRevision;

    try {
      revision = await this.store.write(text, base);
    } catch (error) {
      if (error instanceof EntryConflict) {
        if (error.current.owner !== base.owner) {
          throw new DraftOwnerChanged();
        }

        this.base = error.current;
        this.buffer.refresh(entryText(error.current.entry));

        return true;
      }

      throw error;
    }

    if (revision.owner !== base.owner) {
      throw new DraftOwnerChanged();
    }

    this.base = revision;
    const stored = entryText(revision.entry);
    const expected = text.trim() ? text : "";
    this.buffer.refresh(stored === expected ? text : stored);

    return stored !== expected;
  }

  invalidate() {
    this.sequence++;
  }
}

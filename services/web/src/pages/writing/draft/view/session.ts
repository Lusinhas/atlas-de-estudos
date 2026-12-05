import { DraftDocument, type DraftStore } from "../document";
import { type DraftState, DraftStatus } from "./status";

export { type DraftState, pending } from "./status";

export class DraftSession {
  private readonly document: DraftDocument;
  private readonly status: DraftStatus;

  constructor(
    field: Pick<HTMLTextAreaElement, "value">,
    store: DraftStore,
    update: (state: DraftState) => void,
  ) {
    this.document = new DraftDocument(field, store);
    this.status = new DraftStatus(this.document.buffer, update);
  }

  get buffer() {
    return this.document.buffer;
  }

  async open() {
    this.status.report("loading");

    try {
      this.status.review(await this.document.open());
    } catch (error) {
      this.status.failure("open", error);
    }
  }

  async observe() {
    if (this.status.phase !== "ready") {
      return;
    }

    try {
      this.status.review(await this.document.observe());
    } catch (error) {
      if (this.status.phase === "ready") {
        this.status.failure("observe", error);
      }
    }
  }

  edit() {
    this.status.edit();
  }

  reconcile(join: boolean) {
    if (join && !this.buffer.combine()) {
      this.status.report(
        "conflict",
        "Os textos juntos ultrapassam o limite de 60 mil caracteres.",
      );

      return;
    }

    this.status.report("ready", "Confira o texto antes de salvar.");
  }

  async save() {
    if (this.status.phase !== "ready" || !this.buffer.changed) {
      return;
    }

    const text = this.buffer.text;
    this.status.report("saving");

    try {
      const different = await this.document.save(text);
      const message = text.trim()
        ? "Alterações salvas no caderno."
        : "Registro removido do caderno.";

      this.status.review(
        different,
        this.buffer.changed ? "Há alterações por salvar." : message,
      );
    } catch (error) {
      this.status.failure("save", error);
    }
  }

  close() {
    this.document.invalidate();
    this.status.close();
  }
}

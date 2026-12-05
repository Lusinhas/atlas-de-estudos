import { DraftDocument, type DraftStore } from "../document";
import { type DraftState, DraftStatus } from "./status";

export { type DraftState, pending } from "./status";

const conflict = "Já existe outra versão deste rascunho no caderno.";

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
      this.review(await this.document.open());
    } catch {
      this.status.report(
        "error",
        "Não foi possível ler o caderno. Seu texto continua aqui.",
      );
    }
  }

  async observe() {
    if (this.status.phase !== "ready") {
      return;
    }

    try {
      this.review(await this.document.observe());
    } catch {
      if (this.status.phase === "ready") {
        this.status.report("ready", "Não foi possível conferir a versão do caderno.");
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

      this.review(
        different,
        this.buffer.changed ? "Há alterações por salvar." : message,
      );
    } catch {
      this.status.report("ready", "Não foi possível salvar. Seu texto continua aqui.");
    }
  }

  close() {
    this.document.invalidate();
    this.status.close();
  }

  private review(different?: boolean, message = "") {
    if (different !== undefined) {
      this.status.report(
        different ? "conflict" : "ready",
        different ? conflict : message,
      );
    }
  }
}

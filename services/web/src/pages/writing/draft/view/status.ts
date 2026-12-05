import { DraftOwnerChanged } from "../document";

type Phase = "loading" | "ready" | "saving" | "conflict" | "error";
const failures = {
  open: "Não foi possível ler o caderno. Seu texto continua aqui.",
  observe: "Não foi possível conferir a versão do caderno.",
  save: "Não foi possível salvar. Seu texto continua aqui.",
};

export type DraftState = { phase: Phase; message: string; dirty: boolean };

export const pending: DraftState = { phase: "loading", message: "", dirty: false };

export class DraftStatus {
  private state = pending;
  private active = true;

  constructor(
    private readonly buffer: { readonly changed: boolean },
    private readonly update: (state: DraftState) => void,
  ) {}

  get phase() {
    return this.state.phase;
  }

  report(phase: Phase, message = "") {
    const dirty = this.buffer.changed;
    const previous = this.state;

    if (
      !this.active ||
      (previous.phase === phase &&
        previous.message === message &&
        previous.dirty === dirty)
    ) {
      return;
    }

    this.state = { phase, message, dirty };
    this.update(this.state);
  }

  edit() {
    this.report(this.phase, this.phase === "ready" ? "" : this.state.message);
  }

  failure(operation: keyof typeof failures, error: unknown) {
    this.report(
      operation === "open" ? "error" : "ready",
      error instanceof DraftOwnerChanged ? error.message : failures[operation],
    );
  }

  review(different?: boolean, message = "") {
    if (different !== undefined) {
      this.report(
        different ? "conflict" : "ready",
        different ? "Já existe outra versão deste rascunho no caderno." : message,
      );
    }
  }

  close() {
    this.active = false;
  }
}

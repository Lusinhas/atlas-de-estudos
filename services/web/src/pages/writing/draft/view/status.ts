type Phase = "loading" | "ready" | "saving" | "conflict" | "error";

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

  close() {
    this.active = false;
  }
}

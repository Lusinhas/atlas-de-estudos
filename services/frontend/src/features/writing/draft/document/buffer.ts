export class DraftBuffer {
  private base = "";

  constructor(private readonly field: Pick<HTMLTextAreaElement, "value">) {}

  get text() {
    return this.field.value;
  }

  get saved() {
    return this.base;
  }

  get changed() {
    return this.base !== this.text;
  }

  open(saved: string) {
    this.base = saved;

    if (!this.text) {
      this.field.value = saved;
    }

    return Boolean(saved && this.changed);
  }

  observe(saved: string) {
    if (!this.changed) {
      this.field.value = saved;
    }

    return this.refresh(saved);
  }

  refresh(saved: string, candidate = this.text) {
    const conflict = saved !== this.base && saved !== candidate;
    this.base = saved;

    return conflict;
  }

  combine() {
    const combined = [this.base, this.text].filter(Boolean).join("\n\n");

    if (combined.length > 60_000) {
      return false;
    }

    this.field.value = combined;

    return true;
  }
}

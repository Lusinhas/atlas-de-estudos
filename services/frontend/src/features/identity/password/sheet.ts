import { type RefObject, useEffect } from "react";

const phone = "(max-width: 720px)";

export function useSteadySheet(
  field: RefObject<HTMLInputElement | null>,
  active: boolean,
) {
  useEffect(() => {
    const input = field.current;
    const dialog = input?.closest("dialog");

    if (!active || !input || !dialog) {
      return;
    }

    return new SteadySheet(input, dialog).stop;
  }, [field, active]);
}

class SteadySheet {
  private readonly media = matchMedia(phone);
  private readonly refusals = new MutationObserver(() => this.refused());

  constructor(
    private readonly input: HTMLInputElement,
    private readonly dialog: HTMLDialogElement,
  ) {
    input.addEventListener("focus", this.lock);
    input.addEventListener("input", this.lock);
    dialog.addEventListener("close", this.release);
    this.media.addEventListener("change", this.release);

    if (input.form) {
      this.refusals.observe(input.form, { childList: true });
    }
  }

  stop = () => {
    this.input.removeEventListener("focus", this.lock);
    this.input.removeEventListener("input", this.lock);
    this.dialog.removeEventListener("close", this.release);
    this.media.removeEventListener("change", this.release);
    this.refusals.disconnect();
    this.release();
  };

  private lock = () => {
    if (this.media.matches && !this.dialog.style.height) {
      this.dialog.style.height = `${this.dialog.offsetHeight}px`;
    }
  };

  private release = () => {
    this.dialog.style.removeProperty("height");
  };

  private refused() {
    if (this.input.form?.querySelector(".action-error")) {
      this.release();
    }
  }
}

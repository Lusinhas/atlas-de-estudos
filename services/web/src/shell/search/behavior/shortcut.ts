type SearchField = { readonly current: HTMLInputElement | null };

export class SearchShortcut {
  private trigger: HTMLElement | null = null;
  private readonly field: SearchField;
  private readonly show: () => void;

  constructor(field: SearchField, show: () => void) {
    this.show = show;
    this.field = field;
  }

  listen() {
    const field = this.field.current;
    const release = () => {
      this.trigger = null;
    };
    field?.addEventListener("blur", release);
    window.addEventListener("keydown", this.handle);

    return () => {
      field?.removeEventListener("blur", release);
      window.removeEventListener("keydown", this.handle);
    };
  }

  private readonly handle = (event: KeyboardEvent) => {
    if (event.isComposing) {
      return;
    }

    if (event.key === "Escape" && event.target === this.field.current) {
      this.restore();
    } else if (!event.defaultPrevented && isSearchCommand(event)) {
      event.preventDefault();
      this.open();
    }
  };

  private open() {
    const active = document.activeElement;

    if (active !== this.field.current) {
      this.trigger = active instanceof HTMLElement ? active : null;
    }

    this.field.current?.focus();
    this.field.current?.select();
    this.show();
  }

  private restore() {
    if (this.trigger?.isConnected) {
      this.trigger.focus();
    }

    this.trigger = null;
  }
}

function isSearchCommand(event: KeyboardEvent) {
  if (event.ctrlKey || event.metaKey) {
    return event.key.toLowerCase() === "k" && !event.altKey && !event.shiftKey;
  }

  const editing =
    event.target instanceof Element &&
    event.target.closest(
      "input,textarea,select,[contenteditable]:not([contenteditable=false])",
    );

  return event.key === "/" && !event.altKey && !editing;
}

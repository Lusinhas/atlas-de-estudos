export interface SavedFocus {
  key: string;
  start: number | null;
  end: number | null;
}

export function captureFocus(form: HTMLFormElement): SavedFocus | null {
  const active = document.activeElement;
  const holder =
    active instanceof HTMLElement && form.contains(active)
      ? active.closest<HTMLElement>("[data-filter-key]")
      : null;

  if (!holder?.dataset.filterKey) {
    return null;
  }

  const input = holder instanceof HTMLInputElement ? holder : null;

  return {
    key: holder.dataset.filterKey,
    start: input?.selectionStart ?? null,
    end: input?.selectionEnd ?? null,
  };
}

export function restoreFocus(form: HTMLFormElement, saved: SavedFocus | null) {
  if (!saved) {
    return;
  }

  for (const key of [saved.key, fallback(saved.key), "sheet", "search"]) {
    const target = form.querySelector<HTMLElement>(`[data-filter-key="${key}"]`);
    target?.focus({ preventScroll: true });

    if (target && document.activeElement === target) {
      restoreCaret(target, saved);
      return;
    }
  }
}

function fallback(key: string) {
  const [kind, name] = key.split(":");

  if (kind === "remove") {
    return `open:${name}`;
  }

  return kind === "chip" ? "sheet" : "search";
}

function restoreCaret(target: HTMLElement, saved: SavedFocus) {
  if (target instanceof HTMLInputElement && saved.start !== null) {
    target.setSelectionRange(saved.start, saved.end);
  }
}

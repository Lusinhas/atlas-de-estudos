export const syncEvent = "atlas-sync";

export interface SyncNote {
  tone: string;
  label: string;
}

export function announceSync(note: SyncNote) {
  window.dispatchEvent(new CustomEvent<SyncNote>(syncEvent, { detail: note }));
}

export function watchSync() {
  window.addEventListener(syncEvent, (event) => {
    const note = (event as CustomEvent<Partial<SyncNote>>).detail;

    if (typeof note?.label !== "string") {
      return;
    }

    for (const target of document.querySelectorAll<HTMLElement>("[data-sync-status]")) {
      target.textContent = note.label;
      target.dataset.tone = note.tone ?? "";
      target.hidden = !note.label || note.tone !== "attention";
    }
  });
}

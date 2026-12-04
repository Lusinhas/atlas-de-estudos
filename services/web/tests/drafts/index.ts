import type { EntryRevision, NotebookEntry } from "@atlas/notebook";
import type { DraftStore } from "../../src/pages/writing/draft/document";
import {
  DraftSession,
  type DraftState,
  pending,
} from "../../src/pages/writing/draft/view";

export function record(text: string): NotebookEntry {
  return {
    collection: "essay",
    recordId: "caderno-1",
    updatedAt: "2026-11-30T12:00:00Z",
    value: { text },
  };
}

export function revision(text = ""): EntryRevision {
  return { token: `revision:${text}`, entry: text ? record(text) : undefined };
}

export async function write(text: string): Promise<EntryRevision> {
  return revision(text);
}

export function editing(store: DraftStore) {
  const field = { value: "" };
  let view: DraftState = pending;
  const session = new DraftSession(field, store, (state) => {
    view = state;
  });

  return { session, field, view: () => view };
}

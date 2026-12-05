import {
  type EntryRevision,
  type NotebookEntry,
  notebook,
  readRevision,
} from "@atlas/notebook";

import { object, saveText, words } from "@/data/notebook/records";

export interface DraftProps {
  id: string;
  title: string;
  href: string;
}

export interface DraftStore {
  read(): Promise<EntryRevision>;
  write(text: string, base: EntryRevision): Promise<EntryRevision>;
}

export class DraftOwnerChanged extends Error {
  constructor() {
    super("O caderno ativo mudou. Volte ao caderno anterior para salvar.");
  }
}

export function draftStore(props: DraftProps): DraftStore {
  const read = () => readRevision("essay", props.id);

  return {
    read,
    write: (text, base) =>
      saveText({ ...props, collection: "essay" }, text, base.entry, base.token),
  };
}

export function entryText(record?: NotebookEntry) {
  const value = object(record?.value);

  return words(value.text ?? value.body);
}

export const watchEssay = notebook.listen;

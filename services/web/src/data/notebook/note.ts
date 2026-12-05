import { EntryConflict, type EntryRevision, vault } from "@atlas/notebook";
import { useState, useSyncExternalStore } from "react";

import { useOperation } from "@/data/controls";
import { useRecord } from "./hooks";
import { entryText, saveNote } from "./records";

export function useNote(props: Parameters<typeof saveNote>[0]) {
  const { collection, id } = props;
  const saved = useRecord(collection, id);
  const { owner } = useSyncExternalStore(vault.listen, vault.read, vault.server);
  const [draft, setDraft] = useState<{
    text: string;
    owner: string | null;
    base?: string;
  }>();
  const [conflict, setConflict] = useState<EntryRevision>();
  const { busy, message, run, clear } = useOperation();
  const current = draft?.text ?? entryText(saved?.value);

  async function save() {
    if (!draft || conflict) {
      return;
    }

    await run(
      async () => {
        try {
          await saveNote(props, draft.text, draft.owner, draft.base);
          setDraft(undefined);
        } catch (error) {
          if (error instanceof EntryConflict) {
            if (error.current.owner !== draft.owner) {
              throw new Error(
                "O caderno ativo mudou. Volte ao caderno anterior para salvar.",
              );
            }

            setConflict(error.current);
            throw new Error("Há outra versão no caderno. Confira antes de salvar.");
          }

          throw new Error(
            "Não foi possível salvar. Seu texto continua disponível aqui.",
          );
        }
      },
      current.trim()
        ? "Alterações salvas no caderno."
        : "Registro removido do caderno.",
    );
  }

  const edit = (text: string) => {
    if (draft) {
      setDraft({ ...draft, text });
    } else if (owner !== undefined) {
      setDraft({ text, owner, base: saved?.revision });
    }

    if (!conflict) {
      clear();
    }
  };

  const retain = (token: string) => {
    if (draft) {
      setDraft({ ...draft, base: token });
    }

    setConflict(undefined);
    clear();
  };

  return {
    current,
    dirty: !!draft,
    conflict,
    busy,
    ready: owner !== undefined,
    message,
    save,
    edit,
    retain,
  };
}

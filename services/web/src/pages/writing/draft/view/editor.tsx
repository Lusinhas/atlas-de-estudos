import { useEffect, useRef, useState } from "react";

import { BusyLabel, Button } from "@/ui";
import { type DraftProps, draftStore, watchEssay } from "../document";
import { DraftSession, pending } from "./session";

export function EssayDraft({ id, title, href }: DraftProps) {
  const field = useRef<HTMLTextAreaElement>(null);
  const session = useRef<DraftSession | null>(null);
  const [state, setState] = useState(pending);

  useEffect(() => {
    if (!field.current) {
      return;
    }

    const draft = new DraftSession(
      field.current,
      draftStore({ id, title, href }),
      setState,
    );
    session.current = draft;
    void draft.open();

    const stop = watchEssay(() => void draft.observe());

    return () => {
      stop();
      draft.close();
    };
  }, [id, title, href]);

  return (
    <div className="clientFields stack">
      <label className="field">
        <span>Texto da redação</span>
        <textarea
          id="rascunho"
          ref={field}
          rows={14}
          maxLength={60000}
          onInput={() => session.current?.edit()}
        />
      </label>
      {state.phase === "conflict" && (
        <div className="draftConflict">
          <details>
            <summary>Consultar o rascunho salvo</summary>
            <p>{session.current?.buffer.saved}</p>
          </details>
          <div className="actions">
            <Button variant="light" onClick={() => session.current?.reconcile(true)}>
              Juntar os dois textos
            </Button>
            <Button variant="light" onClick={() => session.current?.reconcile(false)}>
              Manter o texto digitado
            </Button>
          </div>
        </div>
      )}
      <div className="actions">
        {state.phase === "error" ? (
          <Button variant="light" onClick={() => void session.current?.open()}>
            Tentar carregar o rascunho
          </Button>
        ) : (
          <Button
            disabled={state.phase !== "ready" || !state.dirty}
            onClick={() => void session.current?.save()}
          >
            <BusyLabel
              busy={state.phase === "saving"}
              working="Salvando…"
              idle="Salvar rascunho"
            />
          </Button>
        )}
      </div>
      <p role="status">{state.message}</p>
      <noscript>Ative o JavaScript para salvar seu texto no caderno.</noscript>
    </div>
  );
}

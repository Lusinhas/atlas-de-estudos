import { useRef, useState } from "react";
import { Button } from "@/ui";
import type { Versions } from "../text";

interface Props {
  data: Versions;
  edit(field: "original" | "thesis" | "evidence", value: string): void;
}

export function Marking({ data, edit }: Props) {
  const original = useRef<HTMLTextAreaElement>(null);
  const [notice, say] = useState("");

  function mark(field: "thesis" | "evidence") {
    const input = original.current;
    const text = input?.value.slice(input.selectionStart, input.selectionEnd).trim();

    if (!text) {
      say("Selecione um trecho no parágrafo original.");

      return;
    }

    edit(field, text);
    say(field === "thesis" ? "Tese marcada." : "Evidência marcada.");
  }

  function copyDraft() {
    const draft = document.querySelector<HTMLTextAreaElement>("#rascunho");
    const text =
      draft?.value.slice(draft.selectionStart, draft.selectionEnd).trim() ||
      draft?.value.split(/\n\s*\n/u).find((part) => part.trim());

    if (!text) {
      say("Escreva ou cole um parágrafo no campo original.");

      return;
    }

    edit("original", text.slice(0, 5000));
    say("");
  }

  return (
    <>
      <label className="field">
        Parágrafo original
        <textarea
          ref={original}
          rows={4}
          maxLength={5000}
          value={data.original}
          readOnly={Boolean(data.second)}
          onChange={(e) => edit("original", e.target.value)}
        />
      </label>
      <div className="actions">
        {!data.original ? (
          <Button variant="light" onClick={copyDraft}>
            Usar trecho do rascunho
          </Button>
        ) : (
          <>
            <Button variant="light" onClick={() => mark("thesis")}>
              Marcar seleção como tese
            </Button>
            <Button variant="light" onClick={() => mark("evidence")}>
              Marcar seleção como evidência
            </Button>
          </>
        )}
      </div>
      {notice && <p role="status">{notice}</p>}
      <label className="field">
        Tese do parágrafo
        <textarea
          rows={2}
          maxLength={5000}
          value={data.thesis}
          onChange={(e) => edit("thesis", e.target.value)}
        />
      </label>
      <label className="field">
        Trecho que sustenta a tese
        <textarea
          rows={2}
          maxLength={5000}
          value={data.evidence}
          onChange={(e) => edit("evidence", e.target.value)}
        />
      </label>
    </>
  );
}

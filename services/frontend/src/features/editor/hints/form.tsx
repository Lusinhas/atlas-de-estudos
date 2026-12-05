import { useState } from "react";
import { useRevalidator } from "react-router";

import { object } from "@/application/data/notebook";
import { Button, Panel } from "@/ui";
import { type DeskItem, fault, mutate } from "../access";

export function Hints({ id, data }: { id: string; data: DeskItem }) {
  const raw = object(data.metadata).hints;
  const hints = Array.isArray(raw) ? raw : [];
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const validator = useRevalidator();

  return (
    <Panel>
      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault();
          const values = new FormData(event.currentTarget);
          const hints = ["first", "second"]
            .map((name) => String(values.get(name) ?? "").trim())
            .filter(Boolean);
          setBusy(true);
          setMessage("");
          void mutate(`/questions/${encodeURIComponent(id)}/hints`, "PATCH", { hints })
            .then(
              () => {
                setMessage("Pistas salvas.");
                void validator.revalidate();
              },
              (error) => setMessage(fault(error)),
            )
            .finally(() => setBusy(false));
        }}
      >
        {[
          ["first", "Pista 1"],
          ["second", "Pista 2"],
        ].map(([name, label], index) => (
          <label key={name} className="field">
            {label}
            <textarea name={name} defaultValue={hints[index]} maxLength={500} />
          </label>
        ))}
        <Button type="submit" disabled={busy}>
          Salvar pistas
        </Button>
        {message && <p role="status">{message}</p>}
      </form>
    </Panel>
  );
}

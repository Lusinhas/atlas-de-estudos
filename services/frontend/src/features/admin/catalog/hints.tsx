import { type FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router";
import { Button, Page } from "../../../ui/styles";
import { adminJson, fault, jsonBody } from "../client";
import { type Item, label } from "./sections";

const back = { href: "/admin/questoes", label: "Questões" };

export function QuestionHints() {
  const { id = "" } = useParams();
  const endpoint = `/questions/${encodeURIComponent(id)}`;
  const [item, setItem] = useState<Item>();
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const task = new AbortController();
    setItem(undefined);
    setNotice(undefined);
    void adminJson<Item>(endpoint, { signal: task.signal }).then(setItem, (error) => {
      if (!task.signal.aborted) {
        setNotice({ text: fault(error), error: true });
      }
    });
    return () => task.abort();
  }, [endpoint]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const hints = fields
      .getAll("hint")
      .map((value) => String(value).trim())
      .filter(Boolean);
    setBusy(true);
    setNotice(undefined);

    try {
      const updated = await adminJson<Item>(
        endpoint,
        jsonBody("PATCH", { metadata: { hints } }),
      );
      setItem(updated);
      setNotice({ text: "Pistas salvas." });
    } catch (error) {
      setNotice({ text: fault(error), error: true });
    } finally {
      setBusy(false);
    }
  }

  const previous = Array.isArray(item?.metadata?.hints) ? item.metadata.hints : [];

  return (
    <Page
      title={item ? label(item) : "Editar pistas"}
      description="Ofereça até duas pistas, da mais geral à mais direta."
      back={back}
    >
      {notice && <p role={notice.error ? "alert" : "status"}>{notice.text}</p>}
      {!item && !notice && <p role="status">Carregando questão…</p>}
      {item && (
        <form className="panel atlas-admin-form" onSubmit={save} key={id}>
          {[0, 1].map((index) => (
            <label className="field" key={index}>
              Pista {index + 1}
              <textarea
                name="hint"
                rows={3}
                maxLength={500}
                defaultValue={
                  typeof previous[index] === "string" ? previous[index] : ""
                }
              />
            </label>
          ))}
          <div className="actions">
            <Button type="submit" disabled={busy}>
              {busy ? "Salvando…" : "Salvar pistas"}
            </Button>
            <Button href="/admin/questoes" variant="secondary">
              Voltar às questões
            </Button>
          </div>
        </form>
      )}
    </Page>
  );
}

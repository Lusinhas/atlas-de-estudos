import { EditorError } from "@atlas/authoring";
import { type FormEvent, useState } from "react";
import { useNavigate, useRevalidator } from "react-router";

import { type DeskItem, deskPath, fault, mutate, type SectionName } from "../access";
import { formPayload } from "../records/payload";

export function useRecordChange(section: SectionName, id: string, data: DeskItem) {
  const fresh = id === "novo";
  const [base, setBase] = useState(data);
  const [revision, setRevision] = useState(data.revision);
  const [busy, setBusy] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [message, setMessage] = useState("");
  const [review, setReview] = useState<DeskItem>();
  const navigate = useNavigate();
  const validator = useRevalidator();
  const endpoint = `/${section}${fresh ? "" : `/${encodeURIComponent(id)}`}`;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const source = new FormData(event.currentTarget);

    if (conflict || busy) {
      return;
    }

    setBusy(true);
    try {
      const body = formPayload(section, source, base);

      if (!fresh && !Object.keys(body).length) {
        setMessage("Nenhuma alteração a salvar.");

        return;
      }

      if (!fresh) {
        body.revision = revision;
      }

      const response = await mutate(endpoint, fresh ? "POST" : "PUT", body);
      const saved = (await response.json()) as DeskItem;
      if (fresh) {
        await navigate(
          deskPath(section, typeof saved.id === "string" ? saved.id : undefined),
        );
      } else {
        setBase(saved);
        setRevision(saved.revision);
        setReview(undefined);
        setMessage("Registro salvo.");
        void validator.revalidate();
      }
    } catch (error) {
      if (error instanceof EditorError && error.status === 409 && !fresh) {
        setConflict(true);
        setReview(undefined);
      }
      setMessage(fault(error));
    } finally {
      setBusy(false);
    }
  }

  async function consult() {
    setBusy(true);

    try {
      const response = await mutate(endpoint, "GET");
      setReview((await response.json()) as DeskItem);
    } catch (error) {
      setMessage(fault(error));
    } finally {
      setBusy(false);
    }
  }

  function rebase() {
    if (typeof review?.revision === "string") {
      setRevision(review.revision);
      setConflict(false);
      setReview(undefined);
      setMessage("Versão atual selecionada. Revise o rascunho e salve novamente.");
    }
  }

  return {
    base,
    busy,
    conflict,
    consult,
    endpoint,
    fresh,
    message,
    rebase,
    review,
    setMessage,
    submit,
  };
}

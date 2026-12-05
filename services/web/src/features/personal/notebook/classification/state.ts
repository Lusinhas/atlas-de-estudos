import { type FormEvent, useEffect, useState } from "react";
import { loadPrivate, removePrivate, savePrivate, subscribe } from "../../state";
import {
  type ErrorQuestion,
  isReason,
  mistakeId,
  mistakeValue,
} from "../errors/causes";

export function useClassification(question: ErrorQuestion, expectedOwner?: string) {
  const key = mistakeId(question.id);
  const [choice, setChoice] = useState("");
  const [saved, setSaved] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    const update = () =>
      void loadPrivate("setting", key, expectedOwner).then(
        (value) => {
          if (active) {
            const next = mistakeValue(value)?.reason ?? "";
            setSaved(next);
            setChoice(next);
          }
        },
        () => active && setNotice("Não foi possível ler o caderno."),
      );
    update();
    const stop = subscribe(update);

    return () => {
      active = false;
      stop();
    };
  }, [key, expectedOwner]);

  async function persist(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isReason(choice)) {
      return;
    }
    setBusy(true);
    try {
      const { id, title, href, subject, subjectId } = question;
      await savePrivate(
        "setting",
        key,
        { id, title, href, subject, subjectId, reason: choice },
        expectedOwner,
      );
      setNotice("Motivo salvo no caderno de erros.");
    } catch {
      setNotice("Não foi possível salvar o motivo.");
    } finally {
      setBusy(false);
    }
  }

  async function clear() {
    setBusy(true);
    try {
      await removePrivate("setting", key, expectedOwner);
      setNotice("Classificação removida.");
    } catch {
      setNotice("Não foi possível remover a classificação.");
    } finally {
      setBusy(false);
    }
  }

  return { choice, setChoice, saved, notice, busy, persist, clear };
}

import { type FormEvent, useState } from "react";
import { request, resources, useAction } from "~/features/editor/session";
import { type Purge, purges } from "./copy";

export function usePurge(section: string, token: string) {
  const [typed, setTyped] = useState("");
  const action = useAction();
  const copy = purges[section];
  const ready = confirms(typed, copy.many);
  const failure = action.notice.tone === "error" ? action.notice.message : "";

  function reset() {
    setTyped("");
    action.notice.dismiss();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!ready || action.pending) {
      return;
    }

    action.run(async () => {
      const resource = resources[section][0];

      await request(`${resource}?confirm=${resource}`, "DELETE", token);
      location.assign(`/admin/${section}`);

      return undefined;
    });
  }

  return {
    copy,
    typed,
    setTyped,
    ready,
    failure,
    pending: action.pending,
    reset,
    submit,
  };
}

export function summary(purge: Purge, total: number) {
  const noun = total === 1 ? purge.one : purge.many;
  const count = total.toLocaleString("pt-BR");

  return `Isso exclui ${count} ${noun} do acervo. ${purge.detail.join(" ")}`;
}

export function confirms(typed: string, word: string) {
  return plain(typed) === plain(word);
}

function plain(text: string) {
  return text.trim().normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("pt-BR");
}

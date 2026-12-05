import { type FormEvent, useState } from "react";
import { useRevalidator } from "react-router";

import { ClientForm } from "@/application/data/browser";
import { BusyLabel, Button, Panel } from "@/ui";

import { fault, mutate } from "../access";

export function Login() {
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const validator = useRevalidator();

  async function enter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);

    try {
      await mutate("/login", "POST", {
        username: form.get("usuario"),
        password: form.get("senha"),
      });
      await validator.revalidate();
    } catch (error) {
      setNotice(fault(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel className="deskLogin">
      <ClientForm className="stack" onSubmit={enter}>
        <label className="field">
          Usuário
          <input required name="usuario" autoComplete="username" />
        </label>
        <label className="field">
          Senha
          <input
            required
            name="senha"
            autoComplete="current-password"
            type="password"
          />
        </label>
        <div className="actions">
          <Button disabled={busy} type="submit">
            <BusyLabel busy={busy} working="Entrando…" idle="Entrar na administração" />
          </Button>
        </div>
        <p role="status">{notice}</p>
      </ClientForm>
    </Panel>
  );
}

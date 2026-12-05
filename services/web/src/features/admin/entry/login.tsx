import { type FormEvent, useState } from "react";
import { Button, Page } from "../../../ui/styles";
import { fault } from "../client";

export function Login({
  initialProblem,
  onLogin,
}: {
  initialProblem: string;
  onLogin: (username: string, password: string) => Promise<void>;
}) {
  const [problem, setProblem] = useState(initialProblem);
  const [working, setWorking] = useState(false);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setWorking(true);
    setProblem("");

    try {
      await onLogin(
        String(fields.get("username") ?? "").trim(),
        String(fields.get("password") ?? ""),
      );
    } catch (error) {
      setProblem(fault(error));
    } finally {
      setWorking(false);
    }
  }

  return (
    <Page
      title="Acesso da equipe"
      description="Entre para revisar e publicar o material da plataforma."
    >
      <form className="panel atlas-admin-form" onSubmit={login}>
        <label className="field">
          Usuário
          <input name="username" autoComplete="username" required />
        </label>
        <label className="field">
          Senha
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        {problem && <p role="alert">{problem}</p>}
        <div className="actions">
          <Button type="submit" disabled={working}>
            {working ? "Entrando…" : "Entrar na administração"}
          </Button>
        </div>
      </form>
    </Page>
  );
}

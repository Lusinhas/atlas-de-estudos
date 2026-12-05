import { request } from "~/features/editor/session/request";
import { Action } from "~/features/identity/controls";
import type { Settings } from "./model";

const labels: Record<keyof Settings, string> = {
  accessRequired: "Exigir login para acessar o acervo",
  registrationOpen: "Permitir que estudantes criem contas",
  emailVerificationRequired: "Exigir verificação de e-mail",
};

export function Policies({ settings, token }: { settings: Settings; token: string }) {
  const fields = Object.keys(labels) as (keyof Settings)[];

  return (
    <section className="panel">
      <h2>Acesso à plataforma</h2>
      <Action
        label="Salvar configurações"
        perform={async (form) => {
          const changes = Object.fromEntries(fields.map((key) => [key, form.has(key)]));
          await request("student-settings", "PATCH", token, changes);
          location.reload();
        }}
      >
        {fields.map((key) => (
          <label className="check" key={key}>
            <input type="checkbox" name={key} defaultChecked={settings[key]} />
            {labels[key]}
          </label>
        ))}
      </Action>
    </section>
  );
}

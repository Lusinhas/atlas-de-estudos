import { request } from "~/features/editor/session/request";
import { Action } from "~/features/identity/controls";
import { Icon } from "~/ui/elements";
import type { Settings } from "./model";

const labels: Record<keyof Settings, string> = {
  accessRequired: "Exigir login para acessar o acervo",
  registrationOpen: "Permitir que estudantes criem contas",
  emailVerificationRequired: "Exigir verificação de e-mail",
};

const help: Record<keyof Settings, string> = {
  accessRequired: "O início continua aberto aos visitantes.",
  registrationOpen: "Com o cadastro fechado, somente a equipe pode criar contas.",
  emailVerificationRequired: "A confirmação depende de um remetente configurado.",
};

export function Policies({ settings, token }: { settings: Settings; token: string }) {
  const fields = Object.keys(labels) as (keyof Settings)[];

  return (
    <section className="panel">
      <h2>
        <Icon name="lock" size={24} />
        Acesso à plataforma
      </h2>
      <Action
        label="Salvar configurações"
        perform={async (form) => {
          const changes = Object.fromEntries(fields.map((key) => [key, form.has(key)]));
          await request("student-settings", "PATCH", token, changes);
          location.reload();
        }}
      >
        {fields.map((key) => (
          <div className="policy-row" key={key}>
            <label className="check" htmlFor={key}>
              <input
                id={key}
                type="checkbox"
                name={key}
                defaultChecked={settings[key]}
                aria-describedby={`${key}-details`}
              />
              {labels[key]}
            </label>
            <p id={`${key}-details`}>{help[key]}</p>
          </div>
        ))}
      </Action>
    </section>
  );
}

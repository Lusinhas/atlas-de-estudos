import { request } from "~/features/editor/session/request";
import { Action } from "~/features/identity/controls";
import { Icon } from "~/ui/elements";
import type { EditableSettings, Settings } from "./model";

type Setting = keyof EditableSettings;

const labels: Record<Setting, string> = {
  accessRequired: "Exigir login para acessar o acervo",
  registrationOpen: "Permitir que estudantes criem contas",
  emailVerificationRequired: "Exigir verificação de e-mail",
};

const help: Record<Setting, string> = {
  accessRequired: "O início continua aberto aos visitantes.",
  registrationOpen: "Com o cadastro fechado, somente a equipe pode criar contas.",
  emailVerificationRequired: "A confirmação depende de um remetente configurado.",
};

export function Policies({ settings, token }: { settings: Settings; token: string }) {
  const fields = Object.keys(labels) as Setting[];
  const overrides = {
    accessRequired: {
      checked: settings.accessRequiredOverride,
      details: settings.accessRequiredOverride
        ? "O ambiente exige login para acessar o acervo."
        : "O ambiente mantém o acervo aberto a visitantes.",
    },
    registrationOpen: {
      checked: settings.registrationOverride,
      details: settings.registrationOverride
        ? "O ambiente mantém o cadastro público aberto."
        : "O ambiente mantém o cadastro público fechado.",
    },
    emailVerificationRequired: {
      checked: settings.emailVerificationRequiredOverride,
      details: settings.emailVerificationRequiredOverride
        ? "O ambiente exige a confirmação de e-mail."
        : "O ambiente dispensa a confirmação de e-mail.",
    },
  };
  const editable = fields.filter((key) => typeof overrides[key].checked !== "boolean");

  return (
    <section className="panel">
      <h2>
        <Icon name="lock" size={24} />
        Acesso à plataforma
      </h2>
      <Action
        label="Salvar configurações"
        submitDisabled={editable.length === 0}
        perform={async (form) => {
          const changes = Object.fromEntries(
            editable.map((key) => [key, form.has(key)]),
          );
          await request("student-settings", "PATCH", token, changes);
          location.reload();
        }}
      >
        {fields.map((key) => {
          const override = overrides[key];
          const locked = typeof override.checked === "boolean";
          const details = locked
            ? `${override.details} A preferência salva volta a valer quando essa configuração for desativada.`
            : help[key];

          return (
            <div className="policy-row" key={key}>
              <label className="check" htmlFor={key}>
                <input
                  id={key}
                  type="checkbox"
                  name={key}
                  defaultChecked={override.checked ?? settings[key]}
                  disabled={locked}
                  aria-describedby={`${key}-details`}
                />
                {labels[key]}
              </label>
              <p id={`${key}-details`}>{details}</p>
            </div>
          );
        })}
      </Action>
    </section>
  );
}

import { request } from "~/features/editor/session/request";
import { Action } from "~/features/identity/controls";
import { Icon } from "~/ui/elements";
import type { EditableSettings, Settings } from "./model";

type Setting = keyof EditableSettings;
type Override = Exclude<keyof Settings, Setting>;

const policies: Record<
  Setting,
  { label: string; help: string; override: Override; on: string; off: string }
> = {
  accessRequired: {
    label: "Exigir login para acessar o acervo",
    help: "O início continua aberto aos visitantes.",
    override: "accessRequiredOverride",
    on: "O ambiente exige login para acessar o acervo.",
    off: "O ambiente mantém o acervo aberto a visitantes.",
  },
  registrationOpen: {
    label: "Permitir que estudantes criem contas",
    help: "Com o cadastro fechado, somente a equipe pode criar contas.",
    override: "registrationOverride",
    on: "O ambiente mantém o cadastro público aberto.",
    off: "O ambiente mantém o cadastro público fechado.",
  },
  emailVerificationRequired: {
    label: "Exigir verificação de e-mail",
    help: "A confirmação depende de um remetente configurado.",
    override: "emailVerificationRequiredOverride",
    on: "O ambiente exige a confirmação de e-mail.",
    off: "O ambiente dispensa a confirmação de e-mail.",
  },
};

const fields = Object.keys(policies) as Setting[];
const restored =
  "A preferência salva volta a valer quando essa configuração for desativada.";

export function Policies({ settings, token }: { settings: Settings; token: string }) {
  const locked = (key: Setting) =>
    typeof settings[policies[key].override] === "boolean";
  const editable = fields.filter((key) => !locked(key));

  async function save(form: FormData) {
    const changes = Object.fromEntries(editable.map((key) => [key, form.has(key)]));

    await request("student-settings", "PATCH", token, changes);
    location.reload();
  }

  return (
    <section className="window access-policies" aria-labelledby="access-policies">
      <h2 className="window-title" id="access-policies">
        <Icon name="lock" size={16} />
        Acesso à plataforma
      </h2>
      <div className="window-body">
        <Action
          label="Salvar configurações"
          submitDisabled={editable.length === 0}
          perform={save}
        >
          {fields.map((key) => (
            <Policy key={key} name={key} settings={settings} />
          ))}
        </Action>
      </div>
    </section>
  );
}

function Policy({ name, settings }: { name: Setting; settings: Settings }) {
  const policy = policies[name];
  const forced = settings[policy.override];
  const locked = typeof forced === "boolean";
  const details = locked
    ? `${forced ? policy.on : policy.off} ${restored}`
    : policy.help;

  return (
    <div className="policy-row" data-locked={locked || undefined}>
      <label>
        <input
          type="checkbox"
          name={name}
          defaultChecked={forced ?? settings[name]}
          disabled={locked}
          aria-describedby={`${name}-details`}
        />
        <span>{policy.label}</span>
      </label>
      {locked && <span className="tag warning">Definido pelo ambiente</span>}
      <p id={`${name}-details`}>{details}</p>
    </div>
  );
}

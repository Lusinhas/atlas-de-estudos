import type { FormEvent } from "react";
import { request, useAction } from "~/features/editor/session/request";
import { ContentSection } from "~/features/identity/settings";
import { Toast } from "~/ui/elements";
import { SettingSwitch, SettingsFooter } from "~/ui/settings";
import type { EditableSettings, Settings } from "./model";

type Setting = keyof EditableSettings;
type Override = Exclude<keyof Settings, Setting>;

interface Policy {
  label: string;
  help: string;
  override: Override;
  on: string;
  off: string;
}

const policies: Record<Setting, Policy> = {
  accessRequired: {
    label: "Exigir entrada para acessar o acervo",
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

  const action = useAction();

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const changes = Object.fromEntries(editable.map((key) => [key, form.has(key)]));

    action.run(async () => {
      await request("student-settings", "PATCH", token, changes);
      location.reload();

      return undefined;
    });
  }

  const footer = (
    <SettingsFooter>
      <button
        type="submit"
        className="button primary"
        disabled={editable.length === 0}
        aria-disabled={action.pending || undefined}
        data-busy={action.pending || undefined}
      >
        Salvar configurações
      </button>
    </SettingsFooter>
  );

  return (
    <form method="post" className="settings-form" onSubmit={save}>
      <ContentSection
        rows
        title="Acesso à plataforma"
        description="Valem para todas as contas de estudantes desta instalação."
        footer={footer}
      >
        {fields.map((key) => (
          <Rule key={key} name={key} settings={settings} />
        ))}
      </ContentSection>
      <Toast {...action.notice} />
    </form>
  );
}

function Rule({ name, settings }: { name: Setting; settings: Settings }) {
  const policy = policies[name];
  const forced = settings[policy.override];
  const locked = typeof forced === "boolean";
  const details = locked
    ? `${forced ? policy.on : policy.off} ${restored}`
    : policy.help;

  return (
    <SettingSwitch
      name={name}
      title={policy.label}
      description={locked ? <Locked text={details} /> : details}
      defaultChecked={forced ?? settings[name]}
      disabled={locked}
    />
  );
}

function Locked({ text }: { text: string }) {
  return (
    <>
      {text} <strong className="setting-note">Definido pelo ambiente.</strong>
    </>
  );
}

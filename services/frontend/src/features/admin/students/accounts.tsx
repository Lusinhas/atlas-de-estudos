import { useState } from "react";
import { Mark, Role } from "~/features/editor/controls";
import { request } from "~/features/editor/session/request";
import { Action, Dialog, Email, Secret } from "~/features/identity/controls";
import { roles } from "~/features/identity/session";
import { ContentSection } from "~/features/identity/settings";
import { SettingSwitch, SettingsFooter } from "~/ui/settings";
import { type Student, situation } from "./model";

export function NewAccount({ token }: { token: string }) {
  async function create(form: FormData) {
    await request("students", "POST", token, Object.fromEntries(form));
    location.reload();
  }

  return (
    <ContentSection
      rows
      title="Criar conta"
      description="Contas de estudantes, editores e administradores, mesmo com o cadastro público fechado."
    >
      <Action
        label="Criar conta"
        perform={create}
        className="setting-form field-grid editor-create-account"
        footer={(buttons) => <SettingsFooter>{buttons}</SettingsFooter>}
      >
        <Email />
        <Role />
        <Secret label="Senha" creating />
      </Action>
    </ContentSection>
  );
}

interface RowProps {
  student: Student;
  token: string;
  verifying: boolean;
}

export function AccountRow({ student, token, verifying }: RowProps) {
  const [open, setOpen] = useState(false);

  return (
    <tr data-invert="">
      <th scope="row">
        <strong className="editor-email">{student.email}</strong>
      </th>
      <td data-label="Cargo">{roles[student.role]}</td>
      <td data-label="Situação">
        <Mark tag={situation(student, verifying)} />
      </td>
      <td className="editor-record-actions">
        <button type="button" className="button small" onClick={() => setOpen(true)}>
          Editar acesso
          <span className="visually-hidden"> de {student.email}</span>
        </button>
        {open && (
          <Access student={student} token={token} close={() => setOpen(false)} />
        )}
      </td>
    </tr>
  );
}

function Access(props: { student: Student; token: string; close: () => void }) {
  const { student, token } = props;
  const [busy, setBusy] = useState(false);
  const [closing, setClosing] = useState(false);

  async function update(form: FormData) {
    const path = `students/${encodeURIComponent(student.id)}`;
    const body = { role: form.get("role"), disabled: form.has("disabled") };

    await request(path, "PATCH", token, body);
    location.reload();
  }

  return (
    <Dialog
      title={`Editar acesso de ${student.email}`}
      icon="account"
      close={() => setClosing(true)}
      finish={closing ? props.close : undefined}
      busy={busy}
      focusStep={false}
    >
      <Action
        label="Atualizar conta"
        perform={update}
        onBusy={setBusy}
        cancel={() => setClosing(true)}
        submitDisabled={closing}
      >
        <Role value={student.role} />
        <SettingSwitch
          name="disabled"
          title="Desativar conta"
          description="A pessoa deixa de entrar até a conta ser reativada."
          defaultChecked={student.disabled}
        />
      </Action>
    </Dialog>
  );
}

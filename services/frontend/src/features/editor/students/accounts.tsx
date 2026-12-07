import { Role } from "~/features/editor/controls";
import { request } from "~/features/editor/session/request";
import { Action } from "~/features/identity/controls";
import { Credentials } from "~/features/identity/screen/register";
import { roles } from "~/features/identity/session";
import { AtlasIcon, Icon } from "~/ui/elements";
import { type Student, situation } from "./model";

export function NewAccount({ token }: { token: string }) {
  return (
    <section className="window access-create" aria-labelledby="access-create">
      <h2 className="window-title" id="access-create">
        <Icon name="enroll" size={16} />
        Criar conta de estudante
      </h2>
      <div className="window-body">
        <Action
          label="Criar conta"
          perform={async (form) => {
            await request("students", "POST", token, Object.fromEntries(form));
            location.reload();
          }}
        >
          <Credentials creating />
          <Role />
        </Action>
      </div>
    </section>
  );
}

export function ManagedAccount({
  student,
  token,
}: {
  student: Student;
  token: string;
}) {
  const [status, tone] = situation(student);

  async function update(form: FormData) {
    const path = `students/${encodeURIComponent(student.id)}`;
    const body = { role: form.get("role"), disabled: form.has("disabled") };

    await request(path, "PATCH", token, body);
    location.reload();
  }

  return (
    <li className="access-account">
      <div className="access-identity">
        <h3>{student.email}</h3>
        <span className="chips">
          <span className="tag">{roles[student.role]}</span>
          <span className={`tag ${tone}`}>{status}</span>
        </span>
      </div>
      <details className="disclosure access-edit">
        <summary>
          Editar acesso
          <AtlasIcon name="down" size={14} />
        </summary>
        <div className="disclosure-content">
          <Action label="Atualizar conta" perform={update}>
            <Role value={student.role} />
            <label className="editor-check">
              <input
                type="checkbox"
                name="disabled"
                defaultChecked={student.disabled}
              />
              Desativar conta
            </label>
          </Action>
        </div>
      </details>
    </li>
  );
}

import { useId } from "react";
import { request } from "~/features/editor/session/request";
import { Action } from "~/features/identity/controls";
import { Credentials } from "~/features/identity/screen/register";
import { roles, type StudentRole } from "~/features/identity/session";
import { Icon } from "~/ui/elements";
import type { Student } from "./model";

function Role({ value = "student" }: { value?: StudentRole }) {
  const id = useId();

  return (
    <label>
      <span id={id}>Cargo</span>
      <select name="role" aria-labelledby={id} defaultValue={value}>
        {Object.entries(roles).map(([role, label]) => (
          <option key={role} value={role}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function NewAccount({ token }: { token: string }) {
  return (
    <section className="panel">
      <h2>
        <Icon name="account" size={24} />
        Criar conta de estudante
      </h2>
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
  return (
    <li className="managed-account">
      <h3>{student.email}</h3>
      <p>
        <strong>{roles[student.role]}</strong>
        {" · "}
        {student.disabled
          ? "Acesso desativado"
          : student.emailVerified
            ? "E-mail verificado"
            : "Verificação pendente"}
      </p>
      <details className="disclosure">
        <summary>Editar acesso</summary>
        <div className="disclosure-content">
          <Action
            label="Atualizar conta"
            perform={async (form) => {
              await request(
                `students/${encodeURIComponent(student.id)}`,
                "PATCH",
                token,
                {
                  role: form.get("role"),
                  disabled: form.has("disabled"),
                },
              );
              location.reload();
            }}
          >
            <Role value={student.role} />
            <label className="check">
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

import type { Api } from "~/application/routing";
import { read } from "~/features/editor/session/request";
import type { Tag } from "~/features/editor/session/state";
import type { StudentRole, StudentSession } from "~/features/identity/session";

export type EditableSettings = Pick<
  StudentSession,
  "accessRequired" | "registrationOpen" | "emailVerificationRequired"
>;

export type Settings = EditableSettings & {
  accessRequiredOverride?: boolean | null;
  registrationOverride?: boolean | null;
  emailVerificationRequiredOverride?: boolean | null;
};

export interface Student {
  id: string;
  email: string;
  role: StudentRole;
  emailVerified: boolean;
  disabled: boolean;
}

export interface Directory {
  items: Student[];
  page: number;
  total: number;
  pageSize: number;
}

export function situation(student: Student, verifying: boolean): Tag {
  if (student.disabled) {
    return { label: "Acesso desativado", state: "danger" };
  }

  if (!verifying) {
    return { label: "Acesso ativo", state: "done" };
  }

  return student.emailVerified
    ? { label: "E-mail verificado", state: "done" }
    : { label: "Verificação pendente", state: "pending" };
}

export function directory(url: URL, api: Api): Promise<Directory> {
  const query = new URLSearchParams({
    page: url.searchParams.get("pagina") ?? "1",
    search: url.searchParams.get("busca") ?? "",
  });

  return read(api, `/api/admin/students?${query}`);
}

export function policies(api: Api): Promise<Settings> {
  return read(api, "/api/admin/student-settings");
}

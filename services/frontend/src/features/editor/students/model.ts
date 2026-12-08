import type { Api } from "~/application/routing";
import { read } from "~/features/editor/session/request";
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

export function situation(student: Student) {
  if (student.disabled) {
    return ["Acesso desativado", "danger"] as const;
  }

  return student.emailVerified
    ? (["E-mail verificado", "success"] as const)
    : (["Verificação pendente", "warning"] as const);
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

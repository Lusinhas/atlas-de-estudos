import type { Api } from "~/application/routing";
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
  settings: Settings;
  items: Student[];
  page: number;
  total: number;
  pageSize: number;
}

export function situation(student: Student) {
  if (student.disabled) {
    return ["Acesso desativado", "danger"];
  }

  return student.emailVerified
    ? ["E-mail verificado", "success"]
    : ["Verificação pendente", "warning"];
}

export async function directory(url: URL, api: Api): Promise<Directory> {
  const query = new URLSearchParams({
    page: url.searchParams.get("pagina") ?? "1",
    search: url.searchParams.get("busca") ?? "",
  });
  const [settings, result] = await Promise.all([
    get(api, "/api/admin/student-settings"),
    get(api, `/api/admin/students?${query}`),
  ]);

  return { ...result, settings };
}

async function get(api: Api, path: string) {
  const response = await api(path);

  if (!response.ok) {
    throw Object.assign(new Error(), { status: response.status });
  }

  return response.json();
}

import { session } from "~/features/identity/session/model";
import { type Session, sessionOf } from "~/ui/session";

type Api = (path: string, init?: RequestInit) => Promise<Response>;

export interface Access {
  session: Session;
  registrationOpen: boolean;
}

const guest: Access = { session: "none", registrationOpen: false };

export async function readAccess(api: Api): Promise<Access> {
  try {
    const response = await api("/api/student/session");

    if (!response.ok) {
      return guest;
    }

    const student = session(await response.json());
    const editorial = student.role === "admin" || student.role === "editor";

    return {
      session: sessionOf({ id: student.id, editorial }),
      registrationOpen: student.registrationOpen,
    };
  } catch {
    return guest;
  }
}

export function accessOf(data: unknown): Access {
  const value = (data as { access?: Partial<Access> } | null)?.access;

  return {
    session:
      value?.session === "student" || value?.session === "staff"
        ? value.session
        : "none",
    registrationOpen: value?.registrationOpen === true,
  };
}

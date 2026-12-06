import type { Api } from "~/application/routing";
import { session } from "~/features/identity/session/model";
import { destination, homeEntry } from "~/features/identity/session/navigation";

export async function authorize(url: URL, api: Api) {
  const response = await api("/api/student/session");

  if (!response.ok) {
    throw Object.assign(new Error(), { status: response.status });
  }

  const student = session(await response.json());
  const closed = student.accessRequired && !student.authenticated;
  const path = url.pathname;

  if (/^\/admin(?:\/|$)/.test(path) && student.accessRequired) {
    if (closed) {
      return { redirect: homeEntry(url) };
    }

    if (
      student.role === "student" ||
      (["/admin/estudantes", "/admin/auditoria"].some((area) =>
        path.startsWith(area),
      ) &&
        student.role !== "admin")
    ) {
      return { student, denied: true };
    }
  } else if (closed && path !== "/") {
    return { redirect: homeEntry(url) };
  } else if (!student.authenticated && path === "/conta") {
    return { redirect: "/entrar" };
  }

  if (student.authenticated && path === "/entrar") {
    return { redirect: destination(url) };
  }

  const entry = url.searchParams.get("conta");
  if (student.authenticated && path === "/" && entry === "entrar") {
    return { redirect: destination(url) };
  }

  return { student, landing: accountEntry(url) };
}

export function accountEntry(url: URL) {
  const entry = url.searchParams.get("conta");

  return (
    url.pathname === "/" &&
    [
      "entrar",
      "cadastro",
      "confira-email",
      "verificar",
      "recuperar",
      "redefinir",
    ].includes(entry ?? "")
  );
}

export function privateRedirect(location: string) {
  return new Response(null, {
    status: 303,
    headers: {
      location,
      vary: "Cookie",
      "cache-control": "private, no-store",
      "referrer-policy": "no-referrer",
    },
  });
}

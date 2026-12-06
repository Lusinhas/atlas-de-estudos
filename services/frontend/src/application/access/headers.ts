export function credentials(path: string, raw: string | null) {
  const admin = path.startsWith("/api/admin/");
  const vault = /^\/api\/(?:sync|vaults)(?:\/|$)/.test(path);
  const allowed = admin
    ? /^atlas_(?:admin_(?:session|csrf)|student_session)=/
    : /^atlas_student_session=/;

  return vault
    ? ""
    : (raw ?? "")
        .split(";")
        .map((part) => part.trim())
        .filter((part) => allowed.test(part))
        .join("; ");
}

export function publicRequest(request: Request, path: string) {
  const headers = new Headers(request.headers);
  const cookie = credentials(path, headers.get("cookie"));
  headers.delete("cookie");
  if (cookie) {
    headers.set("cookie", cookie);
  }

  return new Request(request, { headers });
}

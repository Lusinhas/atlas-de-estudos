const cookie = /^atlas_student_session=([a-f0-9]{64});/;

export function request(
  address: string,
  path: "session" | "login" | "logout",
  signal: AbortSignal,
  session?: string,
  body?: object,
) {
  const headers = new Headers({ accept: "application/json" });
  if (session) {
    headers.set("cookie", session);
  }

  if (body) {
    headers.set("origin", address);
    headers.set("content-type", "application/json");
  }

  return fetch(new URL(`/api/student/${path}`, address), {
    method: body ? "POST" : "GET",
    body: body ? JSON.stringify(body) : undefined,
    headers,
    redirect: "manual",
    signal,
  });
}

export function sessionCookie(response: Response) {
  const tokens = response.headers.getSetCookie().flatMap((value) => {
    const match = cookie.exec(value);
    return match ? [match[1]] : [];
  });

  return tokens.length === 1 ? `atlas_student_session=${tokens[0]}` : undefined;
}

export function readyStudent(user: Record<string, unknown>) {
  return (
    user.authenticated === true &&
    user.pendingMfa === false &&
    user.role === "student" &&
    Array.isArray(user.methods) &&
    !user.methods.length
  );
}

export function accessFailure(status: number) {
  return status === 408 || status === 429 || status >= 500 ? "failed" : "configuration";
}

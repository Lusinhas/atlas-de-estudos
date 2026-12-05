import { production, type Transfer } from "~/appearance/hosting/resources";

export interface PublishedPolicy {
  accessRequired: boolean;
  registrationOpen: boolean;
  emailVerificationRequired: boolean;
}

export async function publishedPolicy(
  transfer: Transfer = fetch,
): Promise<PublishedPolicy> {
  const response = await anonymous(production, "/api/student/session", transfer);
  if (response.status === 404) {
    await response.body?.cancel();
    return {
      accessRequired: false,
      registrationOpen: false,
      emailVerificationRequired: false,
    };
  }

  if (!response.ok || !json(response)) {
    throw new Error("A referência não informou uma política de acesso válida.");
  }

  const status = await response.json();
  if (
    status?.authenticated !== false ||
    status.pendingMfa !== false ||
    !Array.isArray(status.methods) ||
    status.methods.length !== 0 ||
    "id" in status ||
    "email" in status ||
    "role" in status ||
    typeof status.accessRequired !== "boolean" ||
    typeof status.registrationOpen !== "boolean" ||
    typeof status.emailVerificationRequired !== "boolean"
  ) {
    throw new Error("A referência não informou uma política anônima válida.");
  }

  return {
    accessRequired: status.accessRequired,
    registrationOpen: status.registrationOpen,
    emailVerificationRequired: status.emailVerificationRequired,
  };
}

export function anonymous(origin: string, path: string, transfer: Transfer = fetch) {
  return transfer(new URL(path, origin).href, {
    method: "GET",
    credentials: "omit",
    redirect: "manual",
    signal: AbortSignal.timeout(12_000),
  });
}

export function json(response: Response) {
  return response.headers.get("content-type")?.split(";")[0] === "application/json";
}

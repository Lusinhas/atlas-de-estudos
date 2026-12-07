import { type Factor, submit } from "~/features/identity/session";
import { type Prepared, prepare, type Setup } from "~/features/identity/totp";
import type { Assertion } from "~/features/identity/webauthn";

export interface Selection {
  method: Factor;
  remove?: { label: string; id?: string; last: boolean };
}

export type Pending =
  | { method: "totp"; setup: Prepared }
  | { method: "passkey"; challenge: Assertion };

export async function start(
  method: Factor,
  data: FormData,
  signal: AbortSignal,
): Promise<Pending> {
  const password = String(data.get("password") ?? "");

  if (method === "passkey") {
    const { enrollPasskey } = await import("~/features/identity/webauthn");
    const label = String(data.get("label") ?? "").trim();
    return { method, challenge: await enrollPasskey(password, label, signal) };
  }

  const setup = await submit<Setup>("mfa/totp/start", { password });
  return { method, setup: await prepare(setup) };
}

export async function conclude(
  { method, remove }: Selection,
  pending: Pending | null,
  data: FormData,
  signal: AbortSignal,
) {
  if (remove) {
    const password = String(data.get("password") ?? "");
    await submit("mfa/remove", { method, id: remove.id, password });
  } else if (pending?.method === "passkey") {
    const { confirmPasskey } = await import("~/features/identity/webauthn");
    await confirmPasskey(pending.challenge, signal);
  } else if (pending?.method === "totp") {
    await submit("mfa/totp/finish", { code: data.get("code") });
  }
}

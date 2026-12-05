import { submit } from "~/features/identity/session";
import type { Assertion } from "~/features/identity/webauthn";

type Options =
  | { method: "none" | "totp" }
  | { method: "passkey"; publicKey: Assertion };

async function options(token: string, signal: AbortSignal) {
  const result = await submit<Options>("password/reset/options", { token }, signal);

  if (result?.method === "none" || result?.method === "totp") {
    return result;
  }

  if (
    result?.method === "passkey" &&
    typeof result.publicKey?.challenge === "string" &&
    result.publicKey.challenge
  ) {
    return result;
  }

  throw new Error(
    "Não foi possível identificar a verificação exigida para esta conta.",
  );
}

export class RecoveryChallenge {
  readonly method: Options["method"];
  private first?: Assertion;

  private constructor(
    private readonly token: string,
    choice: Options,
  ) {
    this.method = choice.method;
    this.first = choice.method === "passkey" ? choice.publicKey : undefined;
  }

  static async open(token: string, signal: AbortSignal) {
    return new RecoveryChallenge(token, await options(token, signal));
  }

  async complete(form: FormData, signal: AbortSignal) {
    const payload = { token: this.token, password: form.get("password") };

    if (this.method === "passkey") {
      const credential = await this.assert(signal);
      return submit("password/reset/complete", { ...payload, credential }, signal);
    }

    if (this.method === "totp") {
      return submit(
        "password/reset/complete",
        { ...payload, code: form.get("code") },
        signal,
      );
    }

    return submit("password/reset/complete", payload, signal);
  }

  private async assert(signal: AbortSignal) {
    const { assertPasskey } = await import("~/features/identity/webauthn");
    let challenge = this.first;
    this.first = undefined;

    if (!challenge) {
      const next = await options(this.token, signal);

      if (next.method !== "passkey") {
        throw new Error(
          "A verificação da conta mudou. Solicite outro link de recuperação.",
        );
      }

      challenge = next.publicKey;
    }

    return assertPasskey(challenge, signal);
  }
}

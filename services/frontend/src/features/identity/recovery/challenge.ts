import type { Assertion } from "~/features/factors/methods";
import { IdentityError, submit } from "~/features/identity/session";

type Options =
  | { method: "none" | "totp" }
  | { method: "passkey"; publicKey: Assertion };

async function options(token: string, signal: AbortSignal) {
  const result = await submit<Options>("password/reset/options", { token }, signal);

  const challenge = result?.method === "passkey" && result.publicKey?.challenge;
  if (
    result?.method === "none" ||
    result?.method === "totp" ||
    (typeof challenge === "string" && challenge)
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
    const proof =
      this.method === "passkey"
        ? { credential: await this.assert(signal) }
        : this.method === "totp"
          ? { code: form.get("code") }
          : {};

    try {
      await submit("password/reset/complete", { ...payload, ...proof }, signal);
    } catch (error) {
      if (!invalidLink(error) || this.method === "none") {
        throw error;
      }

      const next = await options(this.token, signal);
      if (next.method !== this.method) {
        throw error;
      }

      this.first = next.method === "passkey" ? next.publicKey : undefined;
      throw new Error(
        this.method === "totp"
          ? "Confira o código atual no aplicativo e tente novamente."
          : "Tente novamente com a chave de acesso cadastrada.",
      );
    }
  }

  private async assert(signal: AbortSignal) {
    const { assertPasskey } = await import("~/features/factors/methods");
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

export function invalidLink(error: unknown) {
  return (
    error instanceof IdentityError &&
    error.status === 400 &&
    error.code === "RESET_INVALID"
  );
}

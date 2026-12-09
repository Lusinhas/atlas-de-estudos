import {
  browserSupportsWebAuthn,
  type PublicKeyCredentialCreationOptionsJSON,
  type PublicKeyCredentialRequestOptionsJSON,
  startAuthentication,
  startRegistration,
  WebAuthnAbortService,
} from "@simplewebauthn/browser";
import { submit } from "~/features/identity/session";

export type Assertion = PublicKeyCredentialRequestOptionsJSON;

export async function enrollPasskey(
  password: string,
  label: string,
  signal: AbortSignal,
) {
  requireSupport();
  const { publicKey } = await submit<{
    publicKey: PublicKeyCredentialCreationOptionsJSON;
  }>("mfa/passkeys/start", { password, label });
  const credential = await ceremony(signal, () =>
    startRegistration({ optionsJSON: publicKey }),
  );
  const confirmation = await submit<{ publicKey: Assertion }>("mfa/passkeys/finish", {
    credential,
  });
  return confirmation.publicKey;
}

export function assertPasskey(optionsJSON: Assertion, signal: AbortSignal) {
  requireSupport();
  return ceremony(signal, () => startAuthentication({ optionsJSON }));
}

export async function confirmPasskey(optionsJSON: Assertion, signal: AbortSignal) {
  const credential = await assertPasskey(optionsJSON, signal);
  await submit("mfa/passkeys/confirm", { credential });
}

export async function verifyPasskey(signal: AbortSignal) {
  requireSupport();
  const { publicKey } = await submit<{
    publicKey: PublicKeyCredentialRequestOptionsJSON;
  }>("mfa/login/passkeys/start");
  const credential = await assertPasskey(publicKey, signal);
  await submit("mfa/login/passkeys/finish", { credential });
}

function requireSupport() {
  if (!window.isSecureContext || !browserSupportsWebAuthn()) {
    throw new Error(
      "Abra o site em um navegador com suporte a chaves de acesso e conexão segura.",
    );
  }
}

async function ceremony<T>(signal: AbortSignal, perform: () => Promise<T>) {
  signal.throwIfAborted();
  const stop = () => WebAuthnAbortService.cancelCeremony();
  signal.addEventListener("abort", stop, { once: true });

  try {
    const credential = await perform();
    signal.throwIfAborted();
    return credential;
  } catch (cause) {
    if (cause instanceof Error && cause.name === "InvalidStateError") {
      throw new Error("Este autenticador já tem uma chave de acesso para a conta.");
    }

    throw new Error(
      "A chave de acesso não foi confirmada. Tente novamente no seu autenticador.",
    );
  } finally {
    signal.removeEventListener("abort", stop);
  }
}

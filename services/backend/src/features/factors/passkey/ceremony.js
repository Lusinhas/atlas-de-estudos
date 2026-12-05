import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import { decodeClientDataJSON } from "@simplewebauthn/server/helpers";

const base64url = { alphabet: "base64url", omitPadding: true };
const procedures = {
  create: createOptions,
  get: getOptions,
  verifyCreation,
  verifyAssertion,
};

export async function runCeremony(name, input) {
  return procedures[name](input);
}

async function createOptions(input) {
  return generateRegistrationOptions({
    rpName: "Atlas de Estudos",
    rpID: input.rp,
    userID: new TextEncoder().encode(input.student),
    userName: input.email,
    userDisplayName: input.email,
    excludeCredentials: input.credentials,
    attestationType: "none",
    authenticatorSelection: { residentKey: "preferred", userVerification: "required" },
  });
}

async function getOptions(input) {
  return generateAuthenticationOptions({
    rpID: input.rp,
    userVerification: "required",
    allowCredentials: input.credentials,
  });
}

async function verifyCreation(input) {
  if (crossOrigin(input.credential)) {
    return null;
  }

  const { verified, registrationInfo } = await verifyRegistrationResponse(
    options(input),
  );

  if (!verified || !registrationInfo) {
    return null;
  }

  const { id, publicKey, counter, transports } = registrationInfo.credential;
  return {
    id,
    counter,
    transports,
    publicKey: publicKey.toBase64(base64url),
  };
}

async function verifyAssertion(input) {
  const { stored } = input;
  const handle = input.credential.response?.userHandle;

  if (
    crossOrigin(input.credential) ||
    (handle && handle !== new TextEncoder().encode(input.student).toBase64(base64url))
  ) {
    return null;
  }

  const { verified, authenticationInfo } = await verifyAuthenticationResponse({
    ...options(input),
    credential: {
      ...stored,
      publicKey: Uint8Array.fromBase64(stored.publicKey, { alphabet: "base64url" }),
    },
  });

  return verified ? authenticationInfo.newCounter : null;
}

function crossOrigin(credential) {
  const encoded = credential?.response?.clientDataJSON;
  return (
    typeof encoded !== "string" || decodeClientDataJSON(encoded).crossOrigin === true
  );
}

function options(input) {
  return {
    response: input.credential,
    expectedChallenge: input.challenge,
    expectedOrigin: input.origin,
    expectedRPID: input.rp,
    requireUserVerification: true,
  };
}

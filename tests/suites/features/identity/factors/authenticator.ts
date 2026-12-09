import { createHmac } from "node:crypto";
import type { Page } from "@playwright/test";

export async function passkeys(page: Page) {
  const session = await page.context().newCDPSession(page);
  await session.send("WebAuthn.enable");
  await session.send("WebAuthn.addVirtualAuthenticator", {
    options: {
      protocol: "ctap2",
      transport: "internal",
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
      automaticPresenceSimulation: true,
    },
  });

  return () => session.detach();
}

export async function code(uri: string, step = 0) {
  const timeLeft = 30_000 - (Date.now() % 30_000);
  if (timeLeft < 2500) {
    await Bun.sleep(timeLeft);
  }

  const url = new URL(uri);
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const secret = url.searchParams.get("secret") ?? "";
  const bits = Array.from(secret, (letter) =>
    alphabet.indexOf(letter).toString(2).padStart(5, "0"),
  ).join("");
  const bytes = Buffer.from(
    (bits.match(/.{8}/g) ?? []).map((part) => Number.parseInt(part, 2)),
  );
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000) + step));
  const digest = createHmac("sha1", bytes).update(counter).digest();
  const offset = digest[digest.length - 1] & 15;
  const value = digest.readUInt32BE(offset) & 0x7fffffff;

  return String(value % 1_000_000).padStart(6, "0");
}

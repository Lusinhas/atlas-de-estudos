import { expect } from "@playwright/test";
import type { Certificate } from "~/platform/tls";

export async function recoveryLink(
  cert: Certificate["cert"],
  origin: string,
  to: string,
) {
  const mailbox = new URL("/cdn-cgi/local/explorer/api/local/email/sending", origin);
  const options = {
    tls: { ca: cert, rejectUnauthorized: true },
    redirect: "error",
  } as const;
  let id: string | undefined;
  await expect
    .poll(async () => {
      const response = await fetch(mailbox, options);
      expect(response.status).toBe(200);
      const list = await response.json();
      id = list.result[0]?.messageId;

      return !!id;
    })
    .toBe(true);

  mailbox.searchParams.set("email_id", id ?? "");
  const message = await fetch(mailbox, options);
  expect(message.status).toBe(200);
  const { result } = await message.json();
  expect(result.to).toEqual([to]);
  const captured = /https:\/\/[^\s]+\/\?conta=redefinir#[a-f0-9]{64}\b/u.exec(
    result.text,
  );
  if (!captured) {
    throw new Error("O e-mail capturado precisa conter um link de redefinição.");
  }

  const link = new URL(captured[0]);
  expect(link.origin).toBe(origin);
  return link;
}

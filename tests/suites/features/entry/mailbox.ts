import { type APIRequestContext, expect } from "@playwright/test";
import { localOptions } from "@scripts/local/host";
import {
  convertV4MiniflareOptions,
  Log,
  LogLevel,
  Miniflare,
} from "@scripts/node_modules/miniflare";

export async function mailbox(host: Miniflare) {
  const options = await localOptions();
  const backend = options.workers.find((service) => service.name === "atlas-backend");
  if (!backend) {
    throw new Error("O Worker do backend precisa estar disponível na fixture.");
  }

  const address = new URL(await host.ready);
  address.protocol = "https:";
  options.port = Number(address.port);
  backend.email = { send_email: [{ name: "STUDENT_EMAIL" }] };
  backend.bindings = {
    ...backend.bindings,
    STUDENT_EMAIL_FROM: "atlas@example.invalid",
    WEB_ORIGIN: address.origin,
  };
  await host.dispose();
  const secured = new Miniflare({
    ...convertV4MiniflareOptions({
      ...options,
      https: true,
      unsafeLocalExplorer: true,
    }),
    log: new Log(LogLevel.NONE),
  });

  try {
    const { origin } = await secured.ready;
    return { origin, [Symbol.asyncDispose]: () => secured.dispose() };
  } catch (error) {
    await secured.dispose();
    throw error;
  }
}

export async function recoveryLink(
  request: APIRequestContext,
  origin: string,
  to: string,
) {
  const mailbox = new URL("/cdn-cgi/local/explorer/api/local/email/sending", origin);
  let id: string | undefined;
  await expect
    .poll(async () => {
      const response = await request.get(mailbox.href);
      expect(response.status()).toBe(200);
      const list = await response.json();
      id = list.result[0]?.messageId;

      return !!id;
    })
    .toBe(true);

  mailbox.searchParams.set("email_id", id ?? "");
  const message = await request.get(mailbox.href);
  expect(message.status()).toBe(200);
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

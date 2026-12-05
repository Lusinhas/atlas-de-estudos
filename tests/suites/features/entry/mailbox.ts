import { expect } from "@playwright/test";
import { localOptions } from "@scripts/local/host";
import { convertV4MiniflareOptions, Miniflare } from "@scripts/node_modules/miniflare";
import type { Certificate, listener } from "~/platform/tls";

export function mailHost(socket: ReturnType<typeof listener>) {
  return async (site: { state: string; port: number }) => {
    const options = await localOptions(site);
    const backend = options.workers.find((item) => item.name === "atlas-backend");
    if (!backend) {
      throw new Error("A fixture depende do Worker do backend.");
    }

    backend.email = { send_email: [{ name: "STUDENT_EMAIL" }] };
    backend.bindings = {
      ...backend.bindings,
      STUDENT_EMAIL_FROM: "atlas@example.invalid",
      WEB_ORIGIN: socket.origin,
    };
    const host = new Miniflare(
      convertV4MiniflareOptions({
        ...options,
        unsafeLocalExplorer: true,
      }),
    );
    try {
      socket.use(await host.ready);
      return host;
    } catch (error) {
      await host.dispose();
      throw error;
    }
  };
}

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

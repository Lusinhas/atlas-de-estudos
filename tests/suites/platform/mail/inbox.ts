import { expect } from "@playwright/test";
import type { Certificate } from "~/platform/tls";

export class Inbox {
  private readonly received = new Set<string>();

  constructor(
    private readonly cert: Certificate["cert"],
    private readonly origin: string,
  ) {}

  async link(to: string, screen: "verificar" | "redefinir") {
    let id: string | undefined;
    await expect
      .poll(async () => {
        const messages: { messageId: string }[] = await this.read();
        id = messages.find((item) => !this.received.has(item.messageId))?.messageId;
        return Boolean(id);
      })
      .toBe(true);

    if (!id) {
      throw new Error("A caixa local não recebeu a mensagem esperada.");
    }

    const message = await this.read(id);
    const match = /https:\/\/[^\s]+/u.exec(message.text);
    if (!match || message.to.length !== 1 || message.to[0] !== to) {
      throw new Error("A mensagem deve conter um link para o destinatário esperado.");
    }

    const url = new URL(match[0]);
    if (
      url.origin !== this.origin ||
      url.pathname !== "/" ||
      url.search !== `?conta=${screen}` ||
      !/^#[a-f0-9]{64}$/u.test(url.hash)
    ) {
      throw new Error("A mensagem deve apontar para a tela esperada no Worker local.");
    }

    this.received.add(id);
    return url;
  }

  private async read(id?: string) {
    const url = new URL("/cdn-cgi/local/explorer/api/local/email/sending", this.origin);
    if (id) {
      url.searchParams.set("email_id", id);
    }

    const response = await fetch(url, {
      tls: { ca: this.cert, rejectUnauthorized: true },
      redirect: "error",
    });
    expect(response.status).toBe(200);
    return (await response.json()).result;
  }
}

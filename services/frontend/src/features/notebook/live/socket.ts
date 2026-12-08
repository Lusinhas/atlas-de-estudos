import { clientId } from "~/features/notebook/sync";

const heartbeat = 30_000;
const silence = 75_000;
const ceiling = 30_000;
const ended = 4001;

export class Live {
  private socket?: WebSocket;
  private attempts = 0;
  private retry?: ReturnType<typeof setTimeout>;
  private beat?: ReturnType<typeof setInterval>;
  private heard = 0;
  private stopped = false;

  constructor(
    private readonly owner: string,
    private readonly changed: () => void,
    private readonly report: (open: boolean) => void,
    private readonly verify: () => Promise<boolean>,
  ) {}

  connect() {
    if (this.stopped || this.socket || document.visibilityState !== "visible") {
      return;
    }

    clearTimeout(this.retry);

    const socket = new WebSocket(liveAddress(location.href, this.owner));

    this.socket = socket;
    socket.onopen = () => this.opened();
    socket.onmessage = (event) => this.receive(event.data);
    socket.onclose = (event) => this.dropped(socket, event.code);
    socket.onerror = () => socket.close();
  }

  pause() {
    const socket = this.socket;

    clearTimeout(this.retry);
    clearInterval(this.beat);
    this.socket = undefined;
    socket?.close();
    this.report(false);
  }

  stop() {
    if (this.stopped) {
      return;
    }

    this.stopped = true;
    this.pause();
  }

  private opened() {
    this.attempts = 0;
    this.heard = Date.now();
    this.report(true);
    this.pulse();
    this.changed();
  }

  private receive(data: unknown) {
    this.heard = Date.now();

    const message = parse(data);

    if (message?.type === "changed" && message.origin !== clientId()) {
      this.changed();
    }
  }

  private dropped(socket: WebSocket, code: number) {
    if (this.socket !== socket) {
      return;
    }

    this.socket = undefined;
    clearInterval(this.beat);
    this.report(false);

    if (code === ended) {
      this.stopped = true;
    } else if (document.visibilityState === "visible") {
      this.reconnect();
    }
  }

  private reconnect() {
    const span = Math.min(ceiling, 1000 * 2 ** this.attempts);

    this.attempts += 1;
    this.retry = setTimeout(
      () => void this.resume(),
      span / 2 + (Math.random() * span) / 2,
    );
  }

  private async resume() {
    if (await this.verify()) {
      this.connect();
    }
  }

  private pulse() {
    clearInterval(this.beat);
    this.beat = setInterval(() => {
      if (Date.now() - this.heard > silence) {
        this.socket?.close();
        return;
      }

      this.socket?.send(JSON.stringify({ type: "ping" }));
    }, heartbeat);
  }
}

export function liveAddress(page: string, owner: string) {
  const url = new URL("/api/notebook/live", page);

  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.searchParams.set("client", clientId());
  url.searchParams.set("student", owner);

  return url;
}

function parse(data: unknown): { type?: string; origin?: string } | null {
  if (typeof data !== "string") {
    return null;
  }

  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

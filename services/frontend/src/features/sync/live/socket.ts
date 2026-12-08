import { clientId } from "~/features/sync/client";
import { liveAddress, parse } from "./address";
import { Beat } from "./beat";

const ceiling = 30_000;
const ended = 4001;

export class Live {
  private socket?: WebSocket;
  private attempts = 0;
  private retry?: ReturnType<typeof setTimeout>;
  private readonly beat = new Beat();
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
    this.beat.stop();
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
    this.report(true);

    if (this.socket) {
      this.beat.start(this.socket);
    }

    this.changed();
  }

  private receive(data: unknown) {
    this.beat.hear();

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
    this.beat.stop();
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
}

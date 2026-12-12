import { clientId } from "~/features/sync/client";
import { liveAddress, parse } from "./address";
import { Backoff, Beat } from "./timing";

const ended = 4001;

export class Live {
  private socket?: WebSocket;
  private readonly backoff = new Backoff();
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

    this.backoff.cancel();

    const socket = new WebSocket(liveAddress(location.href, this.owner));

    this.socket = socket;
    socket.onopen = () => this.opened();
    socket.onmessage = (event) => this.receive(event.data);
    socket.onclose = (event) => this.dropped(socket, event.code);
    socket.onerror = () => socket.close();
  }

  pause() {
    const socket = this.socket;

    this.backoff.cancel();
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
    this.backoff.reset();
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
      this.backoff.schedule(() => void this.resume());
    }
  }

  private async resume() {
    if (await this.verify()) {
      this.connect();
    }
  }
}

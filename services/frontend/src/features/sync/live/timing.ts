const heartbeat = 30_000;
const silence = 75_000;
const ceiling = 30_000;

export class Beat {
  private timer?: ReturnType<typeof setInterval>;
  private heard = 0;

  start(socket: WebSocket) {
    this.stop();
    this.hear();
    this.timer = setInterval(() => this.check(socket), heartbeat);
  }

  hear() {
    this.heard = Date.now();
  }

  stop() {
    clearInterval(this.timer);
  }

  private check(socket: WebSocket) {
    if (Date.now() - this.heard > silence) {
      socket.close();
      return;
    }

    socket.send(JSON.stringify({ type: "ping" }));
  }
}

export class Backoff {
  private attempts = 0;
  private timer?: ReturnType<typeof setTimeout>;

  schedule(run: () => void) {
    const span = Math.min(ceiling, 1000 * 2 ** this.attempts);

    this.attempts += 1;
    this.timer = setTimeout(run, span / 2 + (Math.random() * span) / 2);
  }

  reset() {
    this.attempts = 0;
  }

  cancel() {
    clearTimeout(this.timer);
  }
}

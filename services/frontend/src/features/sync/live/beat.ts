const heartbeat = 30_000;
const silence = 75_000;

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

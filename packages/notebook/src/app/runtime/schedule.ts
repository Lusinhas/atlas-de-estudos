import { display, failure, refresh, sync, vault } from "../client";

export class Schedule {
  private active = true;
  private timer?: ReturnType<typeof setTimeout>;
  private delay = 1000;

  schedule(wait = 350) {
    clearTimeout(this.timer);

    if (this.active) {
      this.timer = setTimeout(() => void this.tick(), wait);
    }
  }

  stop() {
    this.active = false;
    clearTimeout(this.timer);
  }

  private async tick() {
    try {
      await refresh();

      if (!this.active || !vault.read().vaultId) {
        return;
      }

      if (navigator.onLine === false) {
        display({ status: "Sem conexão" });

        return;
      }

      await sync();
      this.delay = 1000;
    } catch (error) {
      if (this.active) {
        failure(error);
        this.schedule(this.delay);
        this.delay = Math.min(this.delay * 2, 60_000);
      }
    }
  }
}

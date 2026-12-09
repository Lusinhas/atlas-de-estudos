import { isOwnerMismatch } from "~/features/sync/client";
import { Exchange, Interrupted } from "~/features/sync/exchange";
import { account, database } from "~/features/sync/profile";
import { setStatus } from "~/features/sync/status";
import { accountChanged, phaseOf, syncLock } from "./session";

class Scheduler {
  private timer?: ReturnType<typeof setTimeout>;
  private running = false;
  private again = false;

  plan(delay: number) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.run(), delay);
  }

  private async run() {
    if (this.running) {
      this.again = true;
      return;
    }

    this.running = true;

    try {
      await this.exchange();
    } finally {
      this.running = false;

      if (this.again) {
        this.again = false;
        this.plan(0);
      }
    }
  }

  private async exchange() {
    if (!navigator.onLine) {
      setStatus({ phase: "offline" });
      return;
    }

    setStatus({ phase: "syncing" });

    try {
      await this.settle();
    } catch (error) {
      this.fail(error);
    }
  }

  private async settle() {
    const { changed, notice, blocked } = await synchronize();
    const lastSyncAt = new Date().toISOString();
    const phase = !navigator.onLine ? "offline" : blocked ? "large" : "synced";

    setStatus(notice ? { phase, lastSyncAt, notice } : { phase, lastSyncAt });

    if (changed) {
      window.dispatchEvent(new Event("atlas-notebook"));
    }
  }

  private fail(error: unknown) {
    if (isOwnerMismatch(error)) {
      accountChanged();
    } else if (error instanceof Interrupted) {
      this.again = true;
    } else {
      setStatus({ phase: phaseOf(error) });
    }
  }
}

const scheduler = new Scheduler();

export function plan(delay: number) {
  scheduler.plan(delay);
}

function synchronize() {
  const owner = account() ?? "";

  return syncLock(owner, async () => {
    const exchange = new Exchange(await database(), owner);
    const changed = await exchange.run();

    return { changed, notice: exchange.notice, blocked: exchange.blocked.size };
  });
}

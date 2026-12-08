import { accountChanged, plan, restore } from "~/features/sync/control";
import { currentStudent } from "~/features/sync/owner";
import { account } from "~/features/sync/profile";
import { readStatus, setStatus, watchStatus } from "~/features/sync/status";
import { Live } from "./socket";

const polling = 10_000;
const safety = 6;

let lifecycle: SyncLifecycle | undefined;

export function startSync() {
  const owner = account();

  if (lifecycle || !owner || typeof document.addEventListener !== "function") {
    return;
  }

  lifecycle = new SyncLifecycle(owner);
  lifecycle.start();
}

export function scheduleSync(delay = 400) {
  startSync();

  if (lifecycle) {
    plan(delay);
  }
}

class SyncLifecycle {
  private open = false;
  private ticks = 0;
  private readonly live: Live;

  constructor(private readonly owner: string) {
    this.live = new Live(
      owner,
      () => plan(0),
      (state) => this.report(state),
      () => this.confirmOwner(),
    );
  }

  start() {
    window.addEventListener("online", () => this.wake());
    window.addEventListener("offline", () => setStatus({ phase: "offline" }));
    window.addEventListener("atlas-session", () => this.live.stop());
    document.addEventListener("visibilitychange", () => this.visibility());
    watchStatus(() => this.expire());
    setInterval(() => this.tick(), polling);
    void restore();
    this.wake();
  }

  private report(state: boolean) {
    this.open = state;
    setStatus({ live: state });
  }

  private async confirmOwner() {
    const current = await currentStudent();

    if (current === undefined || current === this.owner) {
      return true;
    }

    if (current) {
      accountChanged();
    } else {
      setStatus({ phase: "expired" });
    }

    return false;
  }

  private wake() {
    this.live.connect();
    plan(0);
  }

  private visibility() {
    if (document.visibilityState === "visible") {
      this.wake();
    } else {
      this.live.pause();
    }
  }

  private expire() {
    if (readStatus().phase === "expired") {
      this.live.stop();
    }
  }

  private tick() {
    this.ticks += 1;

    const visible = document.visibilityState === "visible";
    const expired = readStatus().phase === "expired";

    if (visible && !expired && (!this.open || this.ticks % safety === 0)) {
      plan(0);
    }
  }
}

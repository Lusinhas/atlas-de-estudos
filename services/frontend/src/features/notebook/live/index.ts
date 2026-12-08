import { currentStudent } from "~/features/notebook/owner";
import { account } from "~/features/notebook/profile";
import { readStatus, setStatus, watchStatus } from "~/features/notebook/sync";
import { accountChanged, plan, restore } from "./schedule";
import { Live } from "./socket";

export { accountChanged, syncLock } from "./schedule";

const polling = 10_000;
const safety = 6;

let live: Live | undefined;
let open = false;
let ticks = 0;

export function startSync() {
  const owner = account();

  if (live || !owner || typeof document.addEventListener !== "function") {
    return;
  }

  live = new Live(
    owner,
    () => plan(0),
    report,
    () => confirmOwner(owner),
  );
  window.addEventListener("online", wake);
  window.addEventListener("offline", () => setStatus({ phase: "offline" }));
  window.addEventListener("atlas-session", () => live?.stop());
  document.addEventListener("visibilitychange", visibility);
  watchStatus(expire);
  setInterval(tick, polling);
  void restore();
  wake();
}

export function scheduleSync(delay = 400) {
  startSync();

  if (live) {
    plan(delay);
  }
}

function report(state: boolean) {
  open = state;
  setStatus({ live: state });
}

async function confirmOwner(owner: string) {
  const current = await currentStudent();

  if (current === undefined || current === owner) {
    return true;
  }

  if (current) {
    accountChanged();
  } else {
    setStatus({ phase: "expired" });
  }

  return false;
}

function wake() {
  live?.connect();
  plan(0);
}

function visibility() {
  if (document.visibilityState === "visible") {
    wake();
  } else {
    live?.pause();
  }
}

function expire() {
  if (readStatus().phase === "expired") {
    live?.stop();
  }
}

function tick() {
  ticks += 1;

  const visible = document.visibilityState === "visible";
  const expired = readStatus().phase === "expired";

  if (visible && !expired && (!open || ticks % safety === 0)) {
    plan(0);
  }
}

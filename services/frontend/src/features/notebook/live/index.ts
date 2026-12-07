import { account } from "~/features/notebook/profile";
import { readStatus, setStatus, watchStatus } from "~/features/notebook/sync";
import { plan, restore } from "./schedule";
import { Live } from "./socket";

const polling = 10_000;
const safety = 6;

let live: Live | undefined;
let open = false;
let ticks = 0;

export function startSync() {
  if (live || !account() || typeof document.addEventListener !== "function") {
    return;
  }

  live = new Live(
    () => plan(0),
    (state) => {
      open = state;
      setStatus({ live: state });
    },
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

export function scheduleSync(delay = 1200) {
  startSync();

  if (live) {
    plan(delay);
  }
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

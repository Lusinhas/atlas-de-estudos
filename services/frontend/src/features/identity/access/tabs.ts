const sessionKey = "atlas-student-session";
let channel: BroadcastChannel | undefined;
let reloading = false;

export function navigate(path: string) {
  available(() => localStorage.setItem(sessionKey, crypto.randomUUID()));
  available(() => channel?.postMessage("changed"));

  location.replace(path);
}

export function watchSession(privatePage: boolean) {
  const revision = () => available(() => localStorage.getItem(sessionKey));
  const initial = revision();
  channel = openChannel(sessionKey);
  if (channel) {
    channel.onmessage = reloadSession;
  }

  window.addEventListener("storage", (event) => {
    if (event.key === sessionKey) {
      reloadSession();
    }
  });
  window.addEventListener("pageshow", (event) => {
    if (
      event.persisted &&
      (privatePage || initial === undefined || initial !== revision())
    ) {
      reloadSession();
    }
  });
}

export function openChannel(name: string) {
  return available(() => new BroadcastChannel(name));
}

export function reloadSession() {
  if (!reloading) {
    reloading = true;
    document.documentElement.hidden = true;
    location.reload();
  }
}

function available<T>(operation: () => T) {
  try {
    return operation();
  } catch {
    return undefined;
  }
}

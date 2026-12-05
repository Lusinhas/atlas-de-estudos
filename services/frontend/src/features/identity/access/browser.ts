import { cacheName, legacyCache } from "~/features/notebook/worker/policy";

let channel: BroadcastChannel | undefined;

export function navigate(path: string) {
  channel?.postMessage("changed");

  location.replace(path);
}

export function watchAccess(restricted: boolean, authenticated: boolean) {
  if (typeof BroadcastChannel !== "undefined") {
    channel = new BroadcastChannel("atlas-student-session");
    channel.onmessage = () => location.reload();
  }

  if ((restricted || authenticated) && "serviceWorker" in navigator) {
    void navigator.serviceWorker
      .getRegistration("/caderno/sem-rede/")
      .then((reader) => {
        if (reader?.scope === new URL("/caderno/sem-rede/", location.origin).href) {
          return reader.unregister();
        }
      })
      .catch(() => {});
  }

  if ((restricted || authenticated) && "caches" in window) {
    void Promise.all([caches.delete(cacheName), caches.delete(legacyCache)]).catch(
      () => {},
    );
  }

  if (restricted || authenticated) {
    window.addEventListener("pagehide", () => {
      document.documentElement.hidden = true;
    });
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) {
        location.reload();
      }
    });
  }
}

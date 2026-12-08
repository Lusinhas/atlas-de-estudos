import { watchDialog } from "~/features/identity/dialog";
import { cacheName, legacyCache } from "~/features/notebook/worker/policy";
import { watchSession } from "./tabs";

export function watchAccess(restricted: boolean, authenticated: boolean) {
  const privatePage = restricted || authenticated;
  watchSession(privatePage);

  if (!authenticated) {
    watchDialog();
  }

  if (!privatePage) {
    return;
  }

  window.addEventListener("pagehide", () => {
    document.documentElement.hidden = true;
  });

  if (!authenticated) {
    clearOffline();
  }
}

function clearOffline() {
  if ("serviceWorker" in navigator) {
    void navigator.serviceWorker
      .getRegistration("/caderno/sem-rede/")
      .then((reader) => {
        if (reader?.scope === new URL("/caderno/sem-rede/", location.origin).href) {
          return reader.unregister();
        }
      })
      .catch(() => {});
  }

  if ("caches" in window) {
    void Promise.all([caches.delete(cacheName), caches.delete(legacyCache)]).catch(
      () => {},
    );
  }
}

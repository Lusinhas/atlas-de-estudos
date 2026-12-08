import { watchDialog } from "~/features/identity/dialog";
import { guardOffline } from "~/features/notebook/owner";
import { watchSession } from "./tabs";

export function watchAccess(restricted: boolean, authenticated: boolean) {
  const privatePage = restricted || authenticated;

  guardOffline(restricted);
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
}

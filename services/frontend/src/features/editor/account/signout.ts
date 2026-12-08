import { request } from "~/features/editor/session";

export function watchTeamSignOut(token: string) {
  function leave(event: MouseEvent) {
    const target = event.target instanceof Element ? event.target : null;
    const link = target?.closest<HTMLAnchorElement>("a[data-team-signout]");
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

    if (!link || modified || event.button) {
      return;
    }

    event.preventDefault();
    link.setAttribute("aria-busy", "true");
    void request("logout", "POST", token).then(
      () => location.assign("/admin"),
      () => location.assign(link.href),
    );
  }

  document.addEventListener("click", leave);

  return () => document.removeEventListener("click", leave);
}

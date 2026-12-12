import { navigate } from "./tabs";

export function watchSignOut() {
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const link = target?.closest<HTMLAnchorElement>("a[data-signout]");
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

    if (!link || modified || event.button) {
      return;
    }

    event.preventDefault();
    void signOut(link);
  });
}

export async function signOut(link: HTMLAnchorElement) {
  link.setAttribute("aria-busy", "true");

  const response = await fetch("/api/student/logout", {
    method: "POST",
    credentials: "same-origin",
    mode: "same-origin",
    redirect: "error",
    cache: "no-store",
    referrerPolicy: "no-referrer",
  }).catch(() => null);

  if (response?.ok) {
    navigate(link.dataset.signout ?? "/");
  } else {
    location.assign(link.href);
  }
}

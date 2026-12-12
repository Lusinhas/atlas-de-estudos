import { reducedMotion } from "~/ui/motion";
import { plainClick } from "~/ui/navigation";
import { glide } from "./glide";

export function glideAnchors() {
  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element && event.target.closest("a[href]");
    const target =
      link instanceof HTMLAnchorElement && plainClick(event) && destination(link);

    if (!link || !target || reducedMotion()) {
      return;
    }

    event.preventDefault();
    if (link.href !== location.href) {
      history.pushState(null, "", link.href);
    }
    glide(target, link.href);
  });
}

function destination(link: HTMLAnchorElement) {
  const url = new URL(link.href);
  const name = decodeURIComponent(url.hash.slice(1));
  const here =
    (!link.target || link.target === "_self") &&
    url.origin === location.origin &&
    url.pathname === location.pathname &&
    url.search === location.search;
  const target = here && name ? document.getElementById(name) : null;

  return target?.closest("[data-glide]") ? target : null;
}

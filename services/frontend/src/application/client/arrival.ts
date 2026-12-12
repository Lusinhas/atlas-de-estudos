import { section } from "~/application/routing/section";
import { sectionOrder } from "~/ui/header";
import { plainClick, rememberDeparture, takeDeparture } from "~/ui/navigation";

const key = "atlas:arrival";

export function watchDeparture() {
  if (Reflect.has(window, "onpageswap")) {
    watchSwap();
    return;
  }

  let target: string | undefined;

  document.addEventListener("click", (event) => {
    target = undefined;
    const link = event.target instanceof Element && event.target.closest("a[href]");

    if (link instanceof HTMLAnchorElement && plainClick(event) && sameTab(link)) {
      target = link.href;
    }
  });
  window.addEventListener("pagehide", () => {
    save(target);
    target = undefined;
  });
}

export function departedSection() {
  const from = takeDeparture(key, sectionOrder(location.pathname))?.from;

  if (Number.isInteger(from)) {
    return from as number;
  }

  const source = window.navigation?.activation?.from?.url || document.referrer;
  const url = source && URL.parse(source);

  return url && url.origin === location.origin ? sectionOrder(url.pathname) : null;
}

function watchSwap() {
  let target: string | undefined;

  window.navigation?.addEventListener(
    "navigate",
    ({ destination, downloadRequest }) => {
      target =
        destination.sameDocument || downloadRequest ? undefined : destination.url;
    },
  );
  window.addEventListener("pageswap", ({ activation }) => {
    if (activation && activation.navigationType !== "reload") {
      save(activation.entry.url ?? target);
    }

    target = undefined;
  });
}

function sameTab(link: HTMLAnchorElement) {
  return !link.hasAttribute("download") && (!link.target || link.target === "_self");
}

function save(target?: string | null) {
  const url = target && URL.parse(target);

  if (!url || url.origin !== location.origin || !section(url.pathname)) {
    return;
  }

  rememberDeparture(key, sectionOrder(location.pathname), sectionOrder(url.pathname));
}

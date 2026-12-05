import { sectionOrder } from "./links";

export function carryRailPosition() {
  const rail = document.querySelector<HTMLElement>(".sections");
  const navigation = window.navigation;

  if (!rail || !navigation) {
    return;
  }

  const previous = navigation.activation?.from?.getState()?.atlasRail;

  if (typeof previous === "number") {
    rail.scrollLeft = previous;
  }

  navigation.addEventListener("navigate", () => {
    const state = navigation.currentEntry?.getState();

    if (rail.scrollLeft || state?.atlasRail) {
      navigation.updateCurrentEntry({
        state: { ...state, atlasRail: rail.scrollLeft },
      });
    }
  });
}

export function alignSelection(source: number) {
  const selected = document.querySelector<HTMLAnchorElement>(".mast a[aria-current]");
  const marker = selected?.querySelector<HTMLElement>(".selected-face");
  const links = selected?.parentElement?.querySelectorAll<HTMLAnchorElement>("a");

  if (source < 0 || !selected || !marker || !links) {
    return;
  }

  const preceding = Array.from(links).find(
    ({ pathname }) => sectionOrder(pathname) === source,
  );

  if (!preceding || preceding === selected) {
    return;
  }

  const start = preceding.getBoundingClientRect();
  const end = selected.getBoundingClientRect();
  marker.style.setProperty("--previous-x", `${start.left - end.left}px`);
  marker.style.setProperty("--previous-width", String(start.width / end.width));
}

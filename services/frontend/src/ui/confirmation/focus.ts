export function restoreFocus(
  trigger: HTMLButtonElement,
  region: HTMLElement | null | undefined,
) {
  if (document.activeElement !== document.body) {
    return;
  }

  if (trigger.isConnected) {
    trigger.focus({ preventScroll: true });

    return;
  }

  const heading = region?.isConnected
    ? region.querySelector<HTMLElement>("h2, h3")
    : document.querySelector<HTMLElement>("main h1");

  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

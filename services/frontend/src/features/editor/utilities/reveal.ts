export function revealOnHash() {
  const reveal = () => {
    const panel = document.getElementById("criar");

    if (location.hash !== "#criar" || !(panel instanceof HTMLDetailsElement)) {
      return;
    }

    panel.open = true;
    panel.querySelector("summary")?.focus();
  };

  const follow = (event: MouseEvent) => {
    const link = (event.target as Element).closest?.('a[href$="#criar"]');

    if (link) {
      queueMicrotask(reveal);
    }
  };

  reveal();
  addEventListener("hashchange", reveal);
  document.addEventListener("click", follow);

  return () => {
    removeEventListener("hashchange", reveal);
    document.removeEventListener("click", follow);
  };
}

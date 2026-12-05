export async function leave(dialog: HTMLDialogElement) {
  const preference = matchMedia("(prefers-reduced-motion: reduce)");

  if (preference.matches || !dialog.animate) {
    return;
  }

  dialog.dataset.closing = "";
  const motion = dialog.animate(
    [{ opacity: 1 }, { opacity: 0, transform: "translateY(4px)" }],
    { duration: 120, easing: "ease-in", fill: "forwards" },
  );
  const finish = () => motion.finish();
  preference.addEventListener("change", finish);

  try {
    await motion.finished.catch(() => undefined);
  } finally {
    preference.removeEventListener("change", finish);
  }
}

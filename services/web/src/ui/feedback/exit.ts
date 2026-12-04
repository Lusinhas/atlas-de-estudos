export async function removeWithMotion(
  element: HTMLElement | null,
  remove: () => Promise<void>,
) {
  const preference = matchMedia("(prefers-reduced-motion: reduce)");

  if (!element?.animate || preference.matches) {
    await remove();

    return;
  }

  const animation = collapse(element);
  const stop = () => animation.finish();
  preference.addEventListener("change", stop);

  try {
    await animation.finished.catch(() => undefined);
    await remove();
  } finally {
    preference.removeEventListener("change", stop);
    delete element.dataset.leaving;
    animation.cancel();
  }
}

function collapse(element: HTMLElement) {
  const style = getComputedStyle(element);
  const gap = element.parentElement && getComputedStyle(element.parentElement).rowGap;
  const closeGap = element.parentElement?.children.length !== 1;
  const margin = closeGap && gap ? Number.parseFloat(gap) || 0 : 0;
  element.dataset.leaving = "";

  return element.animate(
    [
      {
        height: `${element.getBoundingClientRect().height}px`,
        paddingTop: style.paddingTop,
        paddingBottom: style.paddingBottom,
        borderTopWidth: style.borderTopWidth,
        borderBottomWidth: style.borderBottomWidth,
        marginBottom: style.marginBottom,
        opacity: 1,
      },
      {
        height: "0px",
        paddingTop: "0px",
        paddingBottom: "0px",
        borderTopWidth: "0px",
        borderBottomWidth: "0px",
        marginBottom: `${-margin}px`,
        opacity: 0,
      },
    ],
    { duration: 210, easing: "cubic-bezier(.3,0,.25,1)", fill: "forwards" },
  );
}

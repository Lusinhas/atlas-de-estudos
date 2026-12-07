export function motionDuration(name: string, fallback: number) {
  const value = rootStyle(name);
  const amount = Number.parseFloat(value);

  if (!Number.isFinite(amount)) {
    return fallback;
  }

  return value.endsWith("ms") ? amount : amount * 1000;
}

export function motionEasing(name: string, fallback: string) {
  return rootStyle(name) || fallback;
}

export function crossDocument(event: NavigateEvent) {
  return (
    event.canIntercept && !event.destination.sameDocument && !event.downloadRequest
  );
}

function rootStyle(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

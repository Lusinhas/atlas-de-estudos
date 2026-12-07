export function rememberDeparture(key: string, from: unknown, to: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify([from, to]));
  } catch {}
}

export function takeDeparture(key: string, destination: unknown): unknown {
  try {
    const stored = sessionStorage.getItem(key);

    if (stored === null) {
      return undefined;
    }

    sessionStorage.removeItem(key);
    const [from, to] = JSON.parse(stored);

    return to === destination ? from : undefined;
  } catch {
    return undefined;
  }
}

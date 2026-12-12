export interface Departure {
  from: unknown;
  age: number;
}

export function rememberDeparture(key: string, from: unknown, to: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify([from, to, Date.now()]));
  } catch {}
}

export function takeDeparture(
  key: string,
  destination: unknown,
): Departure | undefined {
  try {
    const stored = sessionStorage.getItem(key);

    if (stored === null) {
      return undefined;
    }

    sessionStorage.removeItem(key);
    const [from, to, at] = JSON.parse(stored);
    const age = Number.isFinite(at) ? Date.now() - at : Number.POSITIVE_INFINITY;

    return to === destination ? { from, age } : undefined;
  } catch {
    return undefined;
  }
}

export function painted() {
  return performance.getEntriesByType("paint").length > 0;
}

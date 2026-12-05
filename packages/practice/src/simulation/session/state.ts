export interface Item {
  id: string;
  revision: string;
  board: string;
  year: number;
  subject: string;
  subjectSlug?: string;
  number: number;
}

export interface Score {
  correct: number;
  incorrect: number;
  omitted: number;
  changed: number;
  items: { id: string; status: string; answer?: string; choice?: string }[];
}

export interface Session {
  items: Item[];
  index: number;
  choices: Record<string, string>;
  requested: number;
  deadline: number;
  entered: number;
  elapsed: Record<string, number>;
  locked: boolean;
  score?: Score;
}

const storageKey = "atlas.practice.simulation.v1";

export function begin(
  items: Item[],
  requested: number,
  duration: number,
  now: number,
): Session {
  return {
    items,
    requested,
    index: 0,
    choices: {},
    deadline: now + duration * 60000,
    entered: now,
    elapsed: {},
    locked: false,
  };
}

export function move(session: Session, index: number, now: number) {
  const id = session.items[session.index].id;
  const elapsed = Math.max(0, Math.min(session.deadline, now) - session.entered);
  return {
    ...session,
    index,
    entered: now,
    elapsed: { ...session.elapsed, [id]: (session.elapsed[id] ?? 0) + elapsed },
  };
}

export function restore(): Session | null {
  try {
    const s = JSON.parse(
      sessionStorage.getItem(storageKey) ?? "null",
    ) as Session | null;
    if (
      !s ||
      !Array.isArray(s.items) ||
      !s.items.length ||
      !s.items[s.index] ||
      !s.items.every(
        (i) => typeof i.id === "string" && typeof i.revision === "string",
      ) ||
      !s.choices ||
      !s.elapsed ||
      !Number.isFinite(s.deadline)
    ) {
      return null;
    }
    return s;
  } catch {
    return null;
  }
}

export function persist(session: Session | null) {
  if (session) {
    sessionStorage.setItem(storageKey, JSON.stringify(session));
  } else {
    sessionStorage.removeItem(storageKey);
  }
}

export function clock(milliseconds: number) {
  const s = Math.max(0, Math.ceil(milliseconds / 1000));
  return [Math.floor(s / 60), s % 60].map((n) => String(n).padStart(2, "0")).join(":");
}

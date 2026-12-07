import { scoped } from "~/features/identity/session/scope";

interface Departure {
  path: string;
  at: number;
  entry?: string;
}

const reading = /^\/aulas\/([^/]+)\/[^/]+\/?$/;
const tolerance = 1000;

export class LessonTrail {
  private readonly lessonKey = scoped("atlas.study.lesson");
  private readonly departureKey = scoped("atlas.study.departure");

  arrive(course: string, lesson?: string) {
    const place = lesson ? `${course}/${lesson}` : undefined;
    const last = this.read(this.lessonKey);
    const previous = this.previousCourse();

    this.write(this.lessonKey, place);

    return !!(place && last && last !== place && previous === course);
  }

  leave() {
    const departure: Departure = {
      path: location.pathname,
      at: Date.now(),
      entry: window.navigation?.currentEntry?.id,
    };

    this.write(this.departureKey, JSON.stringify(departure));
  }

  private previousCourse() {
    const [, course] = reading.exec(this.previousPage() ?? "") ?? [];

    return course ? guarded(() => decodeURIComponent(course)) : undefined;
  }

  private previousPage() {
    const departure = this.departure();
    const activation = window.navigation?.activation;

    if (!departure) {
      return undefined;
    }

    const direct = activation
      ? !!departure.entry && activation.from?.id === departure.entry
      : departure.at >= performance.timeOrigin - tolerance;

    return direct ? departure.path : undefined;
  }

  private departure() {
    const stored = this.read(this.departureKey);
    this.write(this.departureKey);

    return stored ? parse(stored) : undefined;
  }

  private read(key: string) {
    return guarded(() => sessionStorage.getItem(key));
  }

  private write(key: string, value?: string) {
    guarded(() =>
      value ? sessionStorage.setItem(key, value) : sessionStorage.removeItem(key),
    );
  }
}

function parse(stored: string): Departure | undefined {
  const value = guarded(() => JSON.parse(stored));
  const { path, at, entry } = value ?? {};

  if (typeof path !== "string" || typeof at !== "number") {
    return undefined;
  }

  return { path, at, entry: typeof entry === "string" ? entry : undefined };
}

function guarded<T>(access: () => T) {
  try {
    return access();
  } catch {
    return undefined;
  }
}

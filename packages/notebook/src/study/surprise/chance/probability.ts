import type { completions } from "../selection/completion";

type Lessons = ReturnType<typeof completions>;

export interface Checkpoint {
  startedAt: number;
  id?: string;
  known: Set<string>;
}

export class Graduations {
  private readonly aliases = new Set<string>();
  private readonly newLessons = new Set<string>();
  private readonly total = new Set<string>();

  constructor(
    rows: Lessons,
    private readonly previous: Checkpoint | null,
  ) {
    const identities = new Map<string, string>();

    for (const row of rows) {
      if (row.id) {
        identities.set(row.slug, row.id);
      }
    }

    for (const row of rows) {
      const id = row.id ?? identities.get(row.slug) ?? row.slug;
      this.total.add(id);
      this.aliases.add(id);
      this.aliases.add(row.slug);

      if (
        !previous?.known.has(id) &&
        !previous?.known.has(row.slug) &&
        Date.parse(row.completedAt) >= (previous?.startedAt ?? 0)
      ) {
        this.newLessons.add(id);
      }
    }
  }

  tickets() {
    if (!this.total.size) {
      return 0;
    }

    const count = this.previous ? 2 + this.newLessons.size : 1 + this.total.size;

    return Math.min(16, count);
  }

  checkpoint(now: number, id: string) {
    return {
      id,
      startedAt: Math.max(now, this.previous?.startedAt ?? 0),
      known: [...new Set([...(this.previous?.known ?? []), ...this.aliases])].sort(),
    };
  }
}

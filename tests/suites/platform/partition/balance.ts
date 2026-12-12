export type Timings = Record<string, Record<string, number>>;

export interface Suite {
  file: string;
  specs: { tests: { projectName: string }[] }[];
  suites?: Suite[];
}

export interface Weighted {
  file: string;
  seconds: number;
}

export function weigh(suites: Suite[], timings: Timings): Weighted[] {
  const typical = medians(timings);

  return suites.map((suite) => ({
    file: suite.file,
    seconds: [...counts(suite)].reduce(
      (sum, [project, tests]) =>
        sum + tests * (timings[project]?.[suite.file] ?? typical.get(project) ?? 1),
      0,
    ),
  }));
}

export function balance(files: Weighted[], total: number) {
  const groups = Array.from({ length: total }, () => ({
    seconds: 0,
    files: [] as string[],
  }));
  const ordered = files.toSorted(
    (first, second) =>
      second.seconds - first.seconds || (first.file < second.file ? -1 : 1),
  );

  for (const entry of ordered) {
    const group = groups.reduce((best, next) =>
      next.seconds < best.seconds ? next : best,
    );

    group.files.push(entry.file);
    group.seconds += entry.seconds;
  }

  return groups;
}

function counts(suite: Suite, found = new Map<string, number>()) {
  for (const test of suite.specs.flatMap((spec) => spec.tests)) {
    found.set(test.projectName, (found.get(test.projectName) ?? 0) + 1);
  }

  for (const child of suite.suites ?? []) {
    counts(child, found);
  }

  return found;
}

function medians(timings: Timings) {
  return new Map(
    Object.entries(timings).map(([project, files]) => {
      const values = Object.values(files).toSorted((first, second) => first - second);

      return [project, values[Math.floor(values.length / 2)] ?? 1];
    }),
  );
}

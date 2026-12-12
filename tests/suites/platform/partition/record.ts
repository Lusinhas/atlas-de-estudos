import type { JSONReport, JSONReportSuite } from "@playwright/test/reporter";
import type { Timings } from "./balance";

interface Total {
  seconds: number;
  tests: number;
}

const paths = Bun.argv.slice(2);

if (!paths.length) {
  throw new Error("Informe um ou mais relatórios JSON da suíte do navegador.");
}

const totals = new Map<string, Map<string, Total>>();

for (const path of paths) {
  const report: JSONReport = await Bun.file(path).json();

  for (const suite of report.suites) {
    collect(suite, suite.file);
  }
}

const timings: Timings = Object.fromEntries(
  [...totals]
    .toSorted(([first], [second]) => (first < second ? -1 : 1))
    .map(([project, files]) => [project, averages(files)]),
);

await Bun.write(
  new URL("./timings.json", import.meta.url),
  `${JSON.stringify(timings, null, 2)}\n`,
);

function collect(suite: JSONReportSuite, file: string) {
  for (const test of suite.specs.flatMap((spec) => spec.tests)) {
    const files = totals.get(test.projectName) ?? new Map<string, Total>();
    const total = files.get(file) ?? { seconds: 0, tests: 0 };
    const spent = test.results.reduce((sum, result) => sum + result.duration, 0);

    total.seconds += spent / 1000;
    total.tests += 1;
    files.set(file, total);
    totals.set(test.projectName, files);
  }

  for (const child of suite.suites ?? []) {
    collect(child, file);
  }
}

function averages(files: Map<string, Total>) {
  return Object.fromEntries(
    [...files]
      .toSorted(([first], [second]) => (first < second ? -1 : 1))
      .map(([file, { seconds, tests }]) => [
        file,
        Math.round((seconds / tests) * 10) / 10,
      ]),
  );
}

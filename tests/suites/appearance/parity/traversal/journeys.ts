import { appendFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import type { JSONReport, JSONReportSuite } from "@playwright/test/reporter";
import { fixture } from "~/platform/hosting";
import { message, save } from "./report";

const suites = {
  student: ["features/enrollment/access.spec.ts", "features/identity/privacy.spec.ts"],
  simulation: ["features/practice/simulation.spec.ts"],
} as const;

type Journey = keyof typeof suites;
type Case = { name: string; file: string; project: string; status: string };
export type JourneyResult = { passed: boolean; cases: Case[]; error?: string };

export function hasJourney(id: string): id is Journey {
  return Object.hasOwn(suites, id);
}

function cases(suite: JSONReportSuite): Case[] {
  const current = suite.specs.flatMap((spec) =>
    spec.tests.map((test) => ({
      name: spec.title,
      file: spec.file,
      project: test.projectName,
      status:
        test.status === "expected"
          ? test.results.at(-1)?.status || "missing"
          : test.status,
    })),
  );
  return current.concat((suite.suites ?? []).flatMap(cases));
}

export async function runJourneys(
  id: Journey,
  signal: AbortSignal,
): Promise<JourneyResult> {
  const output = await mkdtemp(join(tmpdir(), "atlas-jornadas-"));
  try {
    const host = await fixture(0, true, false);
    try {
      const files = suites[id];
      const child = Bun.spawn(
        [
          process.execPath,
          "--bun",
          "./node_modules/@playwright/test/cli.js",
          "test",
          ...files,
          "--workers=1",
          "--reporter=json",
          "--trace=off",
          `--output=${output}`,
        ],
        {
          cwd: resolve("tests"),
          env: {
            ...Bun.env,
            ATLAS_TEST_URL: host.origin,
            PLAYWRIGHT_JSON_OUTPUT_FILE: "",
            PLAYWRIGHT_JSON_OUTPUT_NAME: "",
          },
          stdout: "pipe",
          stderr: "ignore",
          signal,
        },
      );
      const [report, code] = await Promise.all([
        new Response(child.stdout).json() as Promise<JSONReport>,
        child.exited,
      ]);
      const results = report.suites.flatMap(cases);
      const covered = files.every((file) =>
        ["computador", "celular"].every((project) =>
          results.some((item) => item.file.endsWith(file) && item.project === project),
        ),
      );

      return {
        passed:
          code === 0 &&
          !report.errors.length &&
          covered &&
          results.every((item) => item.status === "passed"),
        cases: results,
      };
    } finally {
      await host.close();
    }
  } catch (error) {
    return { passed: false, cases: [], error: message(error) };
  } finally {
    await rm(output, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  const id = Bun.env.ATLAS_TRAVERSAL_STAGE;
  if (!id || !hasJourney(id)) {
    throw new Error("Escolha a jornada funcional de estudante ou de simulado.");
  }

  const result = await runJourneys(id, new AbortController().signal);
  const output = Bun.env.ATLAS_TRAVERSAL_OUT ?? ".atlas/traversal";
  await save(join(output, "journey.json"), { stage: id, ...result });
  console.log(
    `${id} / jornadas funcionais: ${result.passed ? "aprovadas" : "falha"} (${result.cases.length} casos).`,
  );

  if (Bun.env.GITHUB_STEP_SUMMARY) {
    const passed = result.cases.filter((item) => item.status === "passed").length;
    await appendFile(
      Bun.env.GITHUB_STEP_SUMMARY,
      `### Jornada · ${id}\n\n` +
        `| Casos registrados | Aprovados |\n| ---: | ---: |\n` +
        `| ${result.cases.length} | ${passed} |\n\n`,
    );
  }

  if (!result.passed) {
    process.exitCode = 1;
  }
}

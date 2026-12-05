import { expect } from "bun:test";
import { catalogTest as test } from "../../inputs/bun";
import { writeFileSync } from "node:fs";
import { Deployment } from "../fixtures";
import { generate, scenario } from "./fixture";

test("valida a autoria e a identidade das alternativas anteriores", () => {
  using job = new Deployment();
  const { review, path, cwd } = scenario(job);

  const body = review.previous.body;
  const alien = { ...review.previous.solution, kind: "externo" };
  const cases = [
    { ...review, previous: { solution: alien } },
    {
      ...review,
      previous: { solution: { ...alien, kind: "editorial", author: "Docente" } },
    },
    { ...review, previous: { body: { ...body, choices: body.choices.slice(1) } } },
    { ...review, previous: { body: { choices: body.choices } } },
    {
      ...review,
      previous: { solution: review.previous.solution },
      solution: undefined,
    },
  ];

  for (const entry of cases) {
    writeFileSync(path, JSON.stringify([entry]));
    const result = generate(job, cwd);
    expect(result.exitCode).toBe(1);
    expect(result.stderr.toString()).toContain("Conferência inválida");
  }
});

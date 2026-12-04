import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { diagnostic, probes } from "../../src/pages/pilots/diagnosis/questions";
import { ProbeStep } from "../../src/pages/pilots/diagnosis/view/probe";

test("a missed prerequisite gives one specific example and a distinct equivalent attempt", () => {
  const state = diagnostic({ phase: "example", step: 0 });
  const view = renderToStaticMarkup(
    <MemoryRouter>
      <ProbeStep data={state} ready value="" choose={() => {}} save={() => {}} />
    </MemoryRouter>,
  );

  expect(view).toContain("retomada=juros");
  expect(view).toContain(probes[0].anchor);
  expect(view).not.toContain(probes[1].anchor);
  expect(probes[0].alternatives).toContain(probes[0].equivalent);
  expect(probes[1].alternatives).toContain(probes[1].equivalent);
  expect(probes[0].prompt).not.toBe(probes[0].again);
});

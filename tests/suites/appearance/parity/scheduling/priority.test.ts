import { expect, test } from "bun:test";
import type { Step } from "~/appearance/parity/exploration/contract";
import { candidateOnly } from "~/appearance/parity/traversal/report";
import { remaining } from ".";

function option(key: string, operation: Step["operation"], destination = "") {
  const candidate = {
    key,
    destination,
    tag: destination ? "a" : "button",
    type: "button",
    frame: "main",
    context: "",
    name: key,
    role: destination ? "link" : "button",
    state: "",
  };
  return { key: operation + key, step: { operation, candidate } };
}

test("prioriza controles novos e distribui modalidades sem descartar menus repetidos", () => {
  const report = candidateOnly(["/catalogo"], "amostra");
  const node = report.pending[0];
  const header = option("Navegação", "click", "/caderno");
  const content = option("Explicação", "click");
  const focus = option("Explicação", "focus");
  const menu = [header, content, focus];
  expect(remaining(menu, node, report)).toEqual(menu);
  report.actions.push({
    state: "início",
    step: header.step,
    outcome: "candidate-only",
    routes: { candidate: "/caderno" },
    issues: [],
  });

  expect(remaining(menu, node, report)).toEqual([content, focus, header]);
  node.done.push(content.key);
  expect(remaining(menu, node, report)).toEqual([focus, header]);
});

test("aciona um controle recém-revelado antes de variar o foco e o ponteiro", () => {
  const report = candidateOnly(["/"], "amostra");
  const click = option("Abrir detalhe", "click");
  const hover = option("Abrir detalhe", "hover");
  const first = option("Mostrar opções", "click");
  report.actions.push({
    state: "inicial",
    step: first.step,
    outcome: "candidate-only",
    issues: [],
  });

  expect(remaining([hover, first, click], report.pending[0], report)).toEqual([
    click,
    hover,
    first,
  ]);
});

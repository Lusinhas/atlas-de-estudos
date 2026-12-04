import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { CircuitLab } from "../../src/pages/pilots/circuit";
import {
  changedCircuit,
  circuits,
  current,
} from "../../src/pages/pilots/circuit/measure/model";
import { Measurements } from "../../src/pages/pilots/circuit/measure/table";

test("the initial circuit calls for a prediction before either control is shown", () => {
  const html = renderToStaticMarkup(<CircuitLab />);

  expect(html).toContain("dobrar a resistência e manter a tensão");
  expect(html).toContain("Registrar previsão e testar");
  expect(html.match(/type="radio"/gu)).toHaveLength(3);
  expect(html).not.toContain('type="range"');
});

test("the two experiments fix different variables and report measured quantities", () => {
  const first = changedCircuit(0);
  const second = changedCircuit(1);

  expect(first.volts).toBe(circuits[0].volts);
  expect(current(first)).toBe(current(circuits[0]) / 2);
  expect(second.ohms).toBe(circuits[1].ohms);
  expect(current(second)).toBe(current(circuits[1]) * 2);

  const table = renderToStaticMarkup(
    <Measurements base={circuits[0]} target={first} actual={circuits[0]} />,
  );
  expect(table).toContain("<caption>Medidas do circuito</caption>");
  expect(table).toContain("Situação proposta");
  expect(table).toContain("Sua exploração");
  expect(table).toContain("12 Ω");
  expect(table).toContain("1 A");
});

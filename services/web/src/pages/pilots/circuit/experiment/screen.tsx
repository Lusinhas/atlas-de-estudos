import { useState } from "react";

import { Button } from "@/ui";
import { Choices, Pilot } from "../../common";
import {
  type Circuit,
  changedCircuit,
  circuits,
  current,
  Diagram,
  Measurements,
  measure,
} from "../measure";
import { Controls } from "./controls";

const predictions = ["Dobra", "Cai pela metade", "Permanece igual"];

export function CircuitLab() {
  const [second, next] = useState(false);

  return (
    <Pilot title="Experimente a lei de Ohm" id="laboratorio-ohm">
      <Experiment key={String(second)} second={second} next={() => next(!second)} />
    </Pilot>
  );
}

function Experiment({ second, next }: { second: boolean; next(): void }) {
  const base = circuits[second ? 1 : 0];
  const [prediction, predict] = useState("");
  const [actual, change] = useState<Circuit>();
  const [reason, explain] = useState("");
  const [submitted, submit] = useState(false);
  const question = second
    ? "O que acontece com a corrente ao dobrar a tensão e manter a resistência?"
    : "O que acontece com a corrente ao dobrar a resistência e manter a tensão?";
  const target = changedCircuit(second ? 1 : 0);

  return (
    <>
      <p>
        Uma fonte ideal de {base.volts} V está ligada a um resistor de {base.ohms} Ω. A
        corrente inicial é {measure(current(base))} A. Considere a temperatura
        constante.
      </p>
      <Diagram circuit={actual ?? base} />
      <Choices
        prompt={question}
        choices={predictions}
        value={prediction}
        select={predict}
        disabled={Boolean(actual)}
      />
      {!actual ? (
        <Button disabled={!prediction} onClick={() => change(target)}>
          Registrar previsão e testar
        </Button>
      ) : (
        <>
          <Controls circuit={actual} change={change} />
          <Measurements base={base} target={target} actual={actual} />
          <label className="field">
            Como a comparação entre I = U/R e sua previsão explica o resultado?
            <textarea
              value={reason}
              onChange={(event) => explain(event.target.value)}
            />
          </label>
          {!submitted ? (
            <Button disabled={!reason.trim()} onClick={() => submit(true)}>
              Comparar com a explicação
            </Button>
          ) : (
            <>
              <p role="status">
                {prediction === predictions[second ? 0 : 1]
                  ? "Sua previsão corresponde à situação proposta."
                  : "Compare a previsão com a situação proposta."}{" "}
                {second
                  ? "Com 3 Ω, passar de 9 V para 18 V dobra a corrente de 3 A para 6 A."
                  : "Com 12 V, passar de 6 Ω para 12 Ω reduz a corrente de 2 A para 1 A."}
              </p>
              <Button variant="light" onClick={next}>
                {second ? "Voltar ao primeiro circuito" : "Experimentar outro circuito"}
              </Button>
            </>
          )}
        </>
      )}
    </>
  );
}

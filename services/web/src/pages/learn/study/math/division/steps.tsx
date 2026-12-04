import { number, OperationFlow } from "../worksheet";
import type { Division } from "./pattern";

export function Step({ at, model }: { at: number; model: Division }) {
  const last = at === model.sums.length - 1;
  const coefficient = number(model.coefficients[at] ?? 0);
  const title =
    at === 0
      ? `Copie o primeiro coeficiente, ${coefficient}.`
      : last
        ? `Adicione o coeficiente ${coefficient} ao produto para obter o resto.`
        : `Multiplique pela raiz e adicione o coeficiente ${coefficient}.`;

  return (
    <>
      <strong>{title}</strong>
      <OperationFlow model={model} at={at} />
    </>
  );
}

export function Ledger({ at, model }: { at: number; model: Division }) {
  return (
    <dl className="divisionLedger">
      <dt>Somas obtidas</dt>
      <dd>
        <ol>
          {model.sums.slice(0, at + 1).map((value, i) => (
            <li key={model.powers[i]}>{number(value)}</li>
          ))}
        </ol>
      </dd>
    </dl>
  );
}

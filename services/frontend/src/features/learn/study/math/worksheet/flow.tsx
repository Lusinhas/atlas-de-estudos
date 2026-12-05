import type { Division } from "../division/pattern";
import { factor, number } from "./value";

export function OperationFlow({ model, at }: { model: Division; at: number }) {
  const { root, sums, products, coefficients } = model;
  const result = sums[at] ?? 0;
  const first = at === 0;
  const previous = first ? result : (sums[at - 1] ?? 0);
  const product = products[at - 1] ?? 0;
  const current = coefficients[at] ?? 0;
  const end = at === sums.length - 1 ? "Resto" : "Soma";
  const large = [previous, product, result, root, current].some(
    (value) => number(value).length > 4,
  );
  const description = first
    ? `Copie ${number(result)} para a linha das somas.`
    : `${number(previous)} vezes ${number(root)} dá ${number(product)}. Somando ${number(current)}, obtemos ${number(result)}.`;

  return (
    <div
      className="divisionFlow"
      role="img"
      aria-label={description}
      data-first={first || undefined}
      data-large={large || undefined}
    >
      <Value value={previous} label={first ? "Coeficiente" : "Soma anterior"} />
      <Arrow label={first ? "copiar" : `× ${factor(root)}`} />
      {!first && (
        <>
          <Value value={product} label="Produto" />
          <Arrow label={`+ ${factor(current)}`} />
        </>
      )}
      <Value value={result} label={first ? "Primeira soma" : end} final />
    </div>
  );
}

function Value({
  value,
  label,
  final,
}: {
  value: number;
  label: string;
  final?: boolean;
}) {
  return (
    <span className="divisionNode" data-final={final || undefined}>
      <b>{number(value)}</b>
      <small>{label}</small>
    </span>
  );
}

function Arrow({ label }: { label: string }) {
  return (
    <span className="divisionConnector">
      <b>{label}</b>
      <span aria-hidden="true" />
    </span>
  );
}

import type { FractionModelDto } from "@atlas/core";

export function comparison(model: FractionModelDto) {
  const other = model.equivalent;

  if (
    model.selected === 3 &&
    model.total === 4 &&
    model.caption === "3 de 4 partes iguais estão pintadas." &&
    other?.selected === 6 &&
    other.total === 8 &&
    other.caption === "6 de 8 partes iguais. A pintura termina no mesmo lugar."
  ) {
    return (
      <p className="fractionExplanation">
        <strong>Cada quarto vale dois oitavos.</strong> A área azul é a mesma nas duas
        barras.
      </p>
    );
  }
}

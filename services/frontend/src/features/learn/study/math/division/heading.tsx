import { Formula } from "@/ui/material/content/formula";
import { number } from "../worksheet";
import { type Division, polynomial } from "./pattern";

export function DivisionHeading({ model, hint }: { model: Division; hint: string }) {
  const dividend = polynomial(model.coefficients);
  const divisor = polynomial([1, -model.root]);

  return (
    <figcaption className="divisionHeading">
      <span className="divisionTitle">
        <b>Divisão de Briot–Ruffini</b>
        <span className="divisionHint" id={hint}>
          Escolha um <strong>termo do dividendo</strong>.
        </span>
      </span>
      <span className="divisionProblem">
        <Formula display={false} tex={dividend} />
        <span className="divisionDivisor">
          <span>
            dividido por <Formula display={false} tex={divisor} />
          </span>
          <span className="divisionRoot">
            <span aria-hidden="true">·</span> Raiz <b>{number(model.root)}</b>
          </span>
        </span>
      </span>
    </figcaption>
  );
}

import { Icon, type SymbolName } from "@/ui/symbols";
import type { Verdict } from "../grading";
import { SumExpression } from "../summation/result";
import { KeyLetters } from "./letters";

const icons: Record<Verdict["outcome"], SymbolName> = {
  correct: "check",
  incorrect: "close",
  recorded: "notebook",
};

export function GradeReport({
  verdict,
  reveal,
  codes,
}: {
  verdict: Verdict;
  reveal: boolean;
  codes?: string[];
}) {
  const { guide, choice, outcome } = verdict;

  const showSum =
    guide.sum != null &&
    codes &&
    (guide.condition === "graded" || guide.condition === "disputed");
  const publishedLabel = showSum ? "Valor publicado" : "Alternativa publicada";

  return (
    <div
      className="gradeReport"
      data-outcome={outcome}
      data-reveal={reveal || undefined}
    >
      <span className="gradeSymbol">
        <Icon name={icons[outcome]} size={21} />
      </span>
      <div className="gradeCopy">
        <strong>{headline(verdict)}</strong>
        <p>
          {outcome === "correct"
            ? "Resposta salva no caderno."
            : `Você marcou ${choice}.`}
        </p>
      </div>
      {(showSum || guide.letters.length > 0) && (
        <span className="gradeKey">
          {guide.condition === "disputed" ? publishedLabel : "Gabarito"}{" "}
          {showSum && guide.sum != null && codes ? (
            <SumExpression total={guide.sum} codes={codes} />
          ) : (
            <KeyLetters letters={guide.letters} />
          )}
        </span>
      )}
    </div>
  );
}

function headline({ outcome, guide }: Verdict) {
  if (outcome === "correct") {
    return "Você acertou!";
  }

  if (outcome === "incorrect") {
    return "Resposta incorreta";
  }

  switch (guide.condition) {
    case "annulled":
      return "Questão anulada";
    case "disputed":
      return "Gabarito contestado";
    default:
      return "Resposta salva sem correção";
  }
}

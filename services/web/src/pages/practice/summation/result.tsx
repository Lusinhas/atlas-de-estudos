import { included } from "./selection";

export function SumExpression({ total, codes }: { total: string; codes: string[] }) {
  const terms = included(total, codes);

  return (
    <span className="sumExpression">
      {terms.length > 1 && <span className="answerTerms">{terms.join(" + ")} = </span>}
      <b className="keyLetter">{total}</b>
    </span>
  );
}

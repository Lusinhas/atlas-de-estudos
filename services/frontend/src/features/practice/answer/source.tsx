import type { QuestionSolution } from "@atlas/core";

import { attachment } from "@/application/data";
import { Citation } from "@/ui/metadata/citation";
import { citationLabel } from "@/ui/metadata/source";

export function SolutionSource({ solution }: { solution: QuestionSolution }) {
  const href = attachment(solution.sourceUrl);
  const provider = solution.sourceProvider?.trim();
  const page = solution.sourcePage;
  const author = solution.author?.trim();
  const credit = author && !/^atlas(?: de estudos)?$/iu.test(author) ? author : null;
  const sameCredit = Boolean(
    credit &&
      provider &&
      credit.localeCompare(provider, "pt-BR", { sensitivity: "base" }) === 0,
  );
  const label = citationLabel(undefined, provider, page);

  if (!label && !href && !credit) {
    return null;
  }

  return (
    <footer className="solutionSource">
      {credit && !sameCredit && <p>Resolução de {credit}</p>}
      {(label || href) && (
        <Citation
          caption={sameCredit ? "Resolução de" : "Fonte da resolução"}
          label={label || "Consultar documento"}
          destination={{ href }}
        />
      )}
    </footer>
  );
}

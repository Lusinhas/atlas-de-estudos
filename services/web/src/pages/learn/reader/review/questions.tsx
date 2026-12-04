import type { CalloutBlock, ListBlock } from "@atlas/core";
import { Inline } from "@/ui/material";
import { FoldIcon, FoldLabel } from "@/ui/symbols";

export function ReviewQuestions({
  list,
  check,
}: {
  list: ListBlock;
  check: CalloutBlock;
}) {
  const answers = numberedAnswers(check.text, list.items.length);

  return (
    <div className="reviewQuestions">
      <ol>
        {list.items.map((question, i) => (
          <li key={question}>
            {answers ? (
              <details>
                <summary>
                  <span className="reviewNumber" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>
                    <Inline text={question} />
                  </span>
                  <FoldIcon />
                </summary>
                <div className="reviewAnswer">
                  <Inline text={answers[i] ?? ""} />
                </div>
              </details>
            ) : (
              <div className="reviewPrompt">
                <span className="reviewNumber" aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  <Inline text={question} />
                </span>
              </div>
            )}
          </li>
        ))}
      </ol>
      {!answers && (
        <details className="reviewCheck">
          <summary className="foldAction" data-relief="">
            <FoldLabel closed="Conferir respostas" open="Recolher respostas" />
          </summary>
          <div className="reviewAnswer">
            <Inline text={check.text} />
          </div>
        </details>
      )}
    </div>
  );
}

function numberedAnswers(text: string, count: number) {
  const lines = text.trim().split(/\n\s*\n/u);

  if (
    lines.length === count &&
    lines.every((line, i) => line.startsWith(`${i + 1}. `))
  ) {
    return lines.map((line) => line.slice(line.indexOf(". ") + 2));
  }
}

import type { QuestionSolution } from "@atlas/core";

import { type Assets, Inline, Material } from "@/ui/material";

interface Props {
  assets: Assets;
  solution: QuestionSolution;
}

export function Explanation({ assets, solution }: Props) {
  const { title, steps, parts, why } = solution;
  const heading =
    title?.trim() || (steps.length || parts.length || why ? "Como resolver" : "");

  if (!heading) {
    return null;
  }

  return (
    <section className="solutionReading">
      <h3>
        <Inline text={heading} />
      </h3>
      {steps.length > 0 && <Material blocks={steps} assets={assets} />}
      {parts.map((part) => (
        <section key={part.label} className="solutionPart">
          <span className="solutionLetter">
            {/^[a-z]$/u.test(part.label) ? `${part.label}.` : part.label}
          </span>
          <div className="solutionContent">
            {part.title && (
              <h4>
                <Inline text={part.title} />
              </h4>
            )}
            <Material blocks={part.blocks} assets={assets} />
          </div>
        </section>
      ))}
      {why && (
        <p className="solutionWhy">
          <Inline text={why} />
        </p>
      )}
    </section>
  );
}

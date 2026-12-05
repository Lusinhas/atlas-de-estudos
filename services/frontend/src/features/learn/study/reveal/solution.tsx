import type { ReactNode } from "react";

import { FoldLabel } from "@/ui/symbols";

export function ExampleSolution({
  children,
  objective = false,
}: {
  children: ReactNode;
  objective?: boolean;
}) {
  return (
    <details className="exampleSolution">
      <summary className="foldAction" data-relief="">
        <FoldLabel
          closed={objective ? "Ver resolução e gabarito" : "Ver resolução e resposta"}
          open="Recolher resolução"
        />
      </summary>
      <div className="foldBody">
        <div className="exampleReasoning">{children}</div>
      </div>
    </details>
  );
}

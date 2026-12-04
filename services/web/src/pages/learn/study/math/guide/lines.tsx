import { Formula, Inline } from "@/ui/material";

import { lines } from "../../text/entries";

export function Equations({
  equations,
  notes,
}: {
  equations: string[];
  notes: string[];
}) {
  return (
    <div className="guideEquations">
      {lines(equations).map(({ value, key, index }) => (
        <div key={key} className="guideLine">
          {notes[index] && (
            <p>
              <Inline text={notes[index]} />
            </p>
          )}
          <Formula display tex={value} />
        </div>
      ))}
    </div>
  );
}

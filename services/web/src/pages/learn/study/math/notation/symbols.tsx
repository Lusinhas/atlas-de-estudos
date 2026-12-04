import { parseAtlasMarkup } from "@atlas/core";
import { useId } from "react";

import { Formula, Inline } from "@/ui/material";
import { labeled } from "../../text/entries";

export function Symbols({ entries }: { entries: [string, string][] }) {
  const heading = useId();

  if (!entries.length) {
    return null;
  }

  return (
    <div className="symbolGuide">
      <h3 id={heading}>Símbolos da fórmula</h3>
      <dl aria-labelledby={heading}>
        {labeled(entries, ([tex]) => tex).map(({ key, value: [tex, meaning] }) => (
          <div key={key}>
            <dt>
              <SymbolName value={tex} />
            </dt>
            <dd>
              <Inline text={meaning} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function SymbolName({ value }: { value: string }) {
  const mixed = parseAtlasMarkup(value).some((node) => node.type === "math");

  return mixed ? <Inline text={value} /> : <Formula tex={value} display={false} />;
}

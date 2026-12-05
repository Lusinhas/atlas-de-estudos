import type { QuestionDetailDto } from "@atlas/core";
import { useId, useState } from "react";

import { Icon } from "@/ui";
import { Material } from "@/ui/material";

import type { Summation } from "./model";
import { included, toggle } from "./selection";

interface Props {
  sum: Summation;
  assets: QuestionDetailDto["assets"];
  value: string;
  change: (value: string) => void;
  busy: boolean;
  writing: string;
}

export function SumChoices({ sum, assets, value, change, busy, writing }: Props) {
  const id = useId();
  const [edited, setEdited] = useState(false);
  const selected = included(value, sum.codes);

  return (
    <div className="sumAnswer">
      <div className="sumSheet">
        <fieldset className="sumChoices" disabled={busy}>
          <legend>Selecione as proposições corretas</legend>
          {sum.items.map((item) => {
            const code = item.label.trim();
            const field = `${id}-${code}`;

            return (
              <div className="sumItem" key={code}>
                <input
                  type="checkbox"
                  id={field}
                  value={code}
                  aria-labelledby={`${field}-code ${field}-text`}
                  checked={selected.includes(code)}
                  onChange={() => {
                    setEdited(true);
                    change(toggle(value, sum.codes, code));
                  }}
                />
                <label className="sumCode" id={`${field}-code`} htmlFor={field}>
                  <span className="sumKey">
                    {code}
                    <Icon name="check" size={13} />
                  </span>
                </label>
                <div className="sumText" id={`${field}-text`}>
                  <Material blocks={item.blocks} assets={assets} />
                </div>
              </div>
            );
          })}
        </fieldset>
        <div className="sumTotal">
          <span className="sumLabel" id={`${id}-total`}>
            Sua seleção
          </span>
          <div className="sumCalculation">
            {selected.slice(0, -1).map((code) => (
              <span className="sumTerm" aria-hidden="true" key={code}>
                {code} +{" "}
              </span>
            ))}
            <span className="sumEnding">
              {selected.length > 1 && (
                <span aria-hidden="true">{selected.at(-1)} = </span>
              )}
              <output
                aria-labelledby={`${id}-total`}
                htmlFor={sum.codes.map((code) => `${id}-${code}`).join(" ")}
              >
                <strong
                  className="sumNumber"
                  key={value || "00"}
                  data-edited={edited || undefined}
                >
                  {selected.length ? value : "0"}
                </strong>
              </output>
            </span>
          </div>
        </div>
      </div>
      {writing && (
        <details className="sumPrevious">
          <summary>Resposta anterior por escrito</summary>
          <p>{writing}</p>
        </details>
      )}
    </div>
  );
}

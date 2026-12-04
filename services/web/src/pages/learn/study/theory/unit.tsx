import { Icon } from "@/ui";
import { Inline } from "@/ui/material";

import { labeled } from "../text";
import type { Unit } from "../types";

export function Glossary({ unit }: { unit: Unit }) {
  return (
    <section className="studyPanel studyTheory">
      <h2>
        <Icon name="notebook" size={21} />
        Conceitos da unidade
      </h2>
      <dl className="unitGlossary">
        {labeled(unit.terms, ([term]) => term).map(
          ({ value: [term, definition], key }) => (
            <div key={key}>
              <dt>
                <Inline text={term} />
              </dt>
              <dd>
                <Inline text={definition} />
              </dd>
            </div>
          ),
        )}
      </dl>
    </section>
  );
}

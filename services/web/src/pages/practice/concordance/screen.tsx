import { useState } from "react";
import { Link } from "react-router";
import { Disclosure, Icon } from "@/ui";
import { FilterResults } from "@/ui/motion";

import { questionPath } from "../booklet/context";
import { type BookletMap, bookletReference, findQuestion } from "./mapping";

type FinderProps = {
  map: BookletMap;
  booklet?: string;
};

export function BookletFinder({ map, booklet }: FinderProps) {
  const [version, setVersion] = useState("");
  const [input, setInput] = useState("1");
  const printed = Number(input);
  const reference = bookletReference(map, version);
  const result = findQuestion(map, version, printed);
  const invalid = input !== "" && !findQuestion(map, map.canonical, printed);
  const versions = [...new Set([map.canonical, ...Object.keys(map.versions)])];

  return (
    <Disclosure title="Localizar no meu caderno" className="bookletFinder">
      <div className="bookletFields">
        <label className="field">
          Versão do caderno
          <select value={version} onChange={(event) => setVersion(event.target.value)}>
            <option value="">Escolha a versão</option>
            {versions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Número impresso
          <input
            type="number"
            min="1"
            max={map.questions.length}
            step="1"
            inputMode="numeric"
            value={input}
            aria-invalid={invalid || undefined}
            onChange={(event) => setInput(event.target.value)}
          />
        </label>
      </div>
      <div role="status" aria-live="polite" aria-atomic="true">
        <FilterResults
          className="bookletMatch"
          selection={result?.id ?? (invalid ? "invalid" : "empty")}
        >
          {result && (
            <Link to={questionPath(result.id, booklet)} viewTransition>
              <span>{`Questão ${printed} do caderno ${version}`}</span>
              <Icon name="arrow" size={16} />
              <strong>{`Abrir questão ${result.number} no Atlas (caderno ${map.canonical})`}</strong>
            </Link>
          )}
          {invalid && `Informe um número de 1 a ${map.questions.length}.`}
        </FilterResults>
      </div>
      <a
        className="bookletReference"
        href={reference.href}
        target="_blank"
        rel="noreferrer"
      >
        {reference.label}
        <Icon name="document" size={15} />
      </a>
    </Disclosure>
  );
}

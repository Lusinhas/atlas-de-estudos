import { Fragment } from "react";

const labels = {
  par: "Parágrafo",
  trecho: "Trecho",
  poema: "Poema",
  linha: "Linha",
  verso: "Verso",
};

const token = /\[(par|trecho|poema|linha|verso) (\d{1,3})\]/gu;

export function locatedText(value: string) {
  if (!value.includes("[")) {
    return value;
  }

  const parts = [];
  let offset = 0;

  for (const marker of value.matchAll(token)) {
    const [raw, name, number] = marker;
    const label = labels[name as keyof typeof labels];
    const line = name === "linha" || name === "verso";

    parts.push(
      <Fragment key={marker.index}>
        {value.slice(offset, marker.index)}
        <span className={line ? "lineLocator" : "passageLocator"}>
          {label} {number}
        </span>
      </Fragment>,
    );

    offset = marker.index + raw.length;
  }

  return parts.length ? [...parts, value.slice(offset)] : value;
}

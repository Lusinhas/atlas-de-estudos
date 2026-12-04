import { useId } from "react";

import { Affiliation } from "../institutions";
import type { DeskItem, SectionName } from "../resources";
import { type Field, fields } from "./fields";
import { inputValue } from "./payload";

export function Inputs({ section, data }: { section: SectionName; data: DeskItem }) {
  return fields(section).map((field) => (
    <RecordInput key={field.key} field={field} data={data} />
  ));
}

function RecordInput({ field, data }: { field: Field; data: DeskItem }) {
  const id = useId();

  if (field.key === "examId" || field.key === "institutionId") {
    return (
      <Affiliation
        data={data}
        question={field.key === "examId"}
        required={field.required}
      />
    );
  }

  const control = {
    id,
    name: field.key,
    defaultValue: inputValue(data, field),
    required: field.required,
  };

  return (
    <div className="field">
      <label htmlFor={id}>{field.title}</label>
      {field.kind === "document" || field.kind === "json" ? (
        <textarea
          {...control}
          rows={6}
          placeholder={
            field.kind === "document"
              ? "Escreva em Markdown ou insira blocos em JSON"
              : undefined
          }
        />
      ) : (
        <input
          {...control}
          type={
            field.kind === "integer" ? "number" : field.kind === "url" ? "url" : "text"
          }
        />
      )}
    </div>
  );
}

import { useId } from "react";
import type { Field } from "../data";
import { RecordOptions } from "./options";

type Props = { field: Field; text: string; locked: boolean };

export function EditorialField({ field, text, locked }: Props) {
  const inputId = useId();

  if (locked) {
    return (
      <div className="notice">
        <strong>{field.label}</strong>
        <p>
          O documento contém blocos estruturados. O conteúdo existente será preservado.
        </p>
      </div>
    );
  }

  return (
    <label className="field" htmlFor={inputId}>
      {field.label}
      {field.kind === "document" ? (
        <textarea
          id={inputId}
          name={field.key}
          defaultValue={text}
          rows={6}
          required={field.required}
          maxLength={24000}
        />
      ) : field.kind === "option" && field.options ? (
        <RecordOptions field={field} text={text} inputId={inputId} />
      ) : field.kind === "choice" ? (
        <select id={inputId} name={field.key} defaultValue={text}>
          <option value="" disabled={field.blank === "reject"}>
            {field.key === "answer" ? "Sem gabarito" : "Manter formato padrão"}
          </option>
          {text && !field.choices?.includes(text) && (
            <option value={text}>{text}</option>
          )}
          {field.choices?.map((choice) => (
            <option key={choice} value={choice}>
              {choice}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={field.kind === "number" ? "number" : "text"}
          id={inputId}
          name={field.key}
          defaultValue={text}
          required={field.required}
          min={field.kind === "number" ? 1 : undefined}
          maxLength={field.limit}
        />
      )}
    </label>
  );
}

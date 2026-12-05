import type { FormEvent, ReactNode } from "react";
import { useSearchParams } from "react-router";
import { Button } from "../../../ui/styles";
import { array, firstText, identifier, object } from "../data";
import { Field } from "./fields";

export interface Choice {
  value: string;
  label: string;
}
export interface Filter {
  name: string;
  label: string;
  options?: readonly Choice[];
  placeholder?: string;
}

export const areas: Choice[] = [
  { value: "humanas", label: "Ciências Humanas" },
  { value: "linguagens", label: "Linguagens" },
  { value: "matematica", label: "Matemática" },
  { value: "natureza", label: "Ciências da Natureza" },
];

export function options(value: unknown) {
  return array(value).flatMap((entry) => {
    const row = object(entry);
    const id = identifier(row.value ?? row.slug ?? row.id ?? row.year ?? entry);
    const label = firstText(row.title, row.shortName, row.name, row.label, id);

    return id ? [{ value: id, label }] : [];
  });
}

export function Filters({
  primary,
  secondary,
  submit,
  children,
}: {
  primary: Filter[];
  secondary?: Filter[];
  submit: string;
  children?: ReactNode;
}) {
  const [params, setParams] = useSearchParams();

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = new URLSearchParams();

    for (const [name, value] of new FormData(event.currentTarget)) {
      if (typeof value === "string" && value.trim()) {
        next.append(name, value.trim());
      }
    }

    setParams(next);
  }

  return (
    <form className="study-filters" key={params.toString()} onSubmit={apply}>
      {primary.map((field) => (
        <Field key={field.name} field={field} params={params} />
      ))}
      {secondary?.length ? (
        <details
          className="study-extra"
          open={secondary.some((field) => params.has(field.name))}
        >
          <summary>Mais filtros</summary>
          <div className="study-advanced">
            {secondary.map((field) => (
              <Field key={field.name} field={field} params={params} />
            ))}
          </div>
        </details>
      ) : null}
      {children}
      <Button type="submit">{submit}</Button>
    </form>
  );
}

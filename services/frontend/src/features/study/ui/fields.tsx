import { useId } from "react";
import type { Filter } from "./filters";

export function Field({ field, params }: { field: Filter; params: URLSearchParams }) {
  const id = useId();
  const { name, options, placeholder } = field;
  const value = params.get(name) ?? "";
  const extra = value && options && !options.some((item) => item.value === value);

  return (
    <label className="study-field" htmlFor={id}>
      {field.label}
      {options ? (
        <select id={id} name={name} defaultValue={value}>
          <option value="">Todas as opções</option>
          {extra ? <option value={value}>{value}</option> : null}
          {options.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          name={name}
          id={id}
          type={name === "busca" ? "search" : "text"}
          placeholder={placeholder}
          defaultValue={value}
        />
      )}
    </label>
  );
}

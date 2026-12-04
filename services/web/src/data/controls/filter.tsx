import { type ReactNode, useId } from "react";
import { Link, useLocation } from "react-router";

export function Select({
  name,
  label,
  options,
  selection,
  emptyLabel = "Todas as opções",
}: {
  name: string;
  label: string;
  emptyLabel?: string;
  options: Array<[string, string]>;
  selection?: string;
}) {
  const id = useId();
  const { search } = useLocation();
  const selected = selection ?? new URLSearchParams(search).get(name) ?? "";

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} name={name} defaultValue={selected} data-selection={selection}>
        <option value="">{emptyLabel}</option>
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}

export function FilterLink({
  name,
  value,
  children,
  className = "entry",
}: {
  name: string;
  value: string;
  children: ReactNode;
  className?: string;
}) {
  const { search, pathname } = useLocation();
  const params = new URLSearchParams(search);
  const active = params.get(name) === value;

  if (active) {
    params.delete(name);
  } else {
    params.set(name, value);
  }

  params.delete("pagina");

  return (
    <Link
      to={{ pathname, search: params.toString() }}
      preventScrollReset
      className={`${className}${active ? " selected" : ""}`}
      data-relief=""
      aria-current={active ? "true" : undefined}
    >
      {children}
    </Link>
  );
}

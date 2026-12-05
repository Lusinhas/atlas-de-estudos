import { Icon } from "~/ui/elements";

export interface Option {
  value: string;
  label: string;
}

export function Select({
  label,
  name,
  options,
  initial,
  empty,
}: {
  label: string;
  name: string;
  options: Option[];
  initial?: string | null;
  empty?: string;
}) {
  return (
    <label>
      {label}
      <span className="pr-select">
        <select name={name} defaultValue={initial ?? ""}>
          <option value="">{empty ?? "Todas as opções"}</option>
          {initial && !options.some(({ value }) => value === initial) && (
            <option value={initial}>{initial}</option>
          )}
          {options.map((o) => (
            <option value={o.value} key={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <Icon name="down" size={16} />
      </span>
    </label>
  );
}

export function Field({
  name,
  label,
  initial,
  placeholder,
}: {
  name: string;
  label: string;
  initial?: string | null;
  placeholder: string;
}) {
  return (
    <label>
      {label}
      <input
        type={name === "busca" ? "search" : "text"}
        name={name}
        placeholder={placeholder}
        defaultValue={initial ?? ""}
      />
    </label>
  );
}

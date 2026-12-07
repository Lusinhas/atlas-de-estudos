export interface Option {
  value: string;
  label: string;
}

interface SelectProps {
  label: string;
  name: string;
  options: Option[];
  initial?: string | null;
  empty?: string;
}

interface FieldProps {
  name: string;
  label: string;
  initial?: string | null;
  placeholder: string;
}

export function Select({ label, name, options, initial, empty }: SelectProps) {
  const known = !initial || options.some(({ value }) => value === initial);

  return (
    <label className="strip-field pr-field">
      <span>{label}</span>
      <select name={name} defaultValue={initial ?? ""}>
        <option value="">{empty ?? "Todas as opções"}</option>
        {!known && <option value={initial}>{initial}</option>}
        {options.map((option) => (
          <option value={option.value} key={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Field({ name, label, initial, placeholder }: FieldProps) {
  return (
    <label className="strip-field pr-field">
      <span>{label}</span>
      <input
        type={name === "busca" ? "search" : "text"}
        name={name}
        placeholder={placeholder}
        defaultValue={initial ?? ""}
      />
    </label>
  );
}

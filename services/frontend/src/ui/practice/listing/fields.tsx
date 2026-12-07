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
    <label className="pr-field">
      <span className="label">{label}</span>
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
    <label className="pr-field">
      <span className="label">{label}</span>
      <input
        type={name === "busca" ? "search" : "text"}
        name={name}
        placeholder={placeholder}
        defaultValue={initial ?? ""}
      />
    </label>
  );
}

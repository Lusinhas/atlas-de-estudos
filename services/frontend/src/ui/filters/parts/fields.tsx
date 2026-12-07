import type { Option } from "~/ui/filters/model";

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
    <label className="filters-field">
      <span className="label">{label}</span>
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
    <label className="filters-field">
      <span className="label">{label}</span>
      <input
        type="text"
        name={name}
        placeholder={placeholder}
        defaultValue={initial ?? ""}
      />
    </label>
  );
}

export function Kept({ url, names }: { url: URL; names: string[] }) {
  return names.flatMap((name) =>
    url.searchParams
      .getAll(name)
      .map((value) => (
        <input key={`${name}=${value}`} type="hidden" name={name} value={value} />
      )),
  );
}

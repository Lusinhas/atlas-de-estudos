import type { Catalog, Label } from "~/features/practice/transport";

interface FiltersProps {
  catalog: Catalog;
  institution: string;
  subject: string;
  pick: (field: "institution" | "subject", value: string) => void;
}

interface ChoiceProps {
  name: "institution" | "subject";
  label: string;
  empty: string;
  value: string;
  options: Label[];
  pick: FiltersProps["pick"];
}

export function Filters({ catalog, institution, subject, pick }: FiltersProps) {
  return (
    <div className="sim-filters">
      <Choice
        name="institution"
        label="Banca"
        empty="Todas"
        value={institution}
        options={catalog.institutions}
        pick={pick}
      />
      <Choice
        name="subject"
        label="Disciplina"
        empty="Todas"
        value={subject}
        options={catalog.subjects.filter((item) => !item.parentId)}
        pick={pick}
      />
    </div>
  );
}

function Choice({ name, label, empty, value, options, pick }: ChoiceProps) {
  return (
    <label className="sim-field">
      <span className="label">{label}</span>
      <select
        name={name}
        value={value}
        onChange={(event) => pick(name, event.target.value)}
      >
        <option value="">{empty}</option>
        {options.map((item) => (
          <option key={item.slug} value={item.slug ?? ""}>
            {item.shortName ?? item.name}
          </option>
        ))}
      </select>
    </label>
  );
}

export function available(catalog: Catalog, institution: string, subject: string) {
  const counts = [
    institution && catalog.institutions.find((item) => item.slug === institution),
    subject && catalog.subjects.find((item) => item.slug === subject),
  ]
    .map((item) => (item ? item.questionCount : undefined))
    .filter((count): count is number => typeof count === "number");

  return counts.length ? Math.min(...counts) : catalog.totals?.questions;
}

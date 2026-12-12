import { Icon } from "~/ui/elements";
import {
  type Facet,
  facetChoices,
  formatCount,
  longList,
  type Option,
  values,
} from "~/ui/filters/model";

interface GroupProps {
  url: URL;
  facet: Facet;
}

export function Group({ url, facet }: GroupProps) {
  const chosen = values(url, facet.name);
  const picker = longList(facet) && !facet.multiple;

  return (
    <fieldset className="filters-group" data-more={facet.more ? "" : undefined}>
      <legend>{facet.label}</legend>
      {picker ? (
        <Picker facet={facet} chosen={chosen} />
      ) : (
        <Choices facet={facet} chosen={chosen} />
      )}
    </fieldset>
  );
}

function Choices({ facet, chosen }: { facet: Facet; chosen: string[] }) {
  const options = withUnknown(facet, chosen);
  const type = facet.multiple ? "checkbox" : "radio";
  const single = options.length === 2 && !facet.align ? "filters-pair" : "filters-list";

  return (
    <div className={facet.multiple ? "filters-choices" : single}>
      {options.map((option) => (
        <label
          key={option.value || "todas"}
          className="filters-choice"
          data-multiple={facet.multiple || undefined}
        >
          <input
            type={type}
            name={facet.name}
            value={option.value}
            defaultChecked={isChosen(chosen, option.value)}
          />
          <Icon name="check" size={16} />
          <span className="filters-label">{option.label}</span>
          {option.count !== undefined && (
            <span className="filters-count">{formatCount(option.count)}</span>
          )}
        </label>
      ))}
    </div>
  );
}

function Picker({ facet, chosen }: { facet: Facet; chosen: string[] }) {
  return (
    <select name={facet.name} defaultValue={chosen[0] ?? ""} aria-label={facet.label}>
      {withUnknown(facet, chosen).map((option) => (
        <option key={option.value || "todas"} value={option.value}>
          {option.count === undefined
            ? option.label
            : `${option.label} (${formatCount(option.count)})`}
        </option>
      ))}
    </select>
  );
}

function withUnknown(facet: Facet, chosen: string[]): Option[] {
  const options = facet.multiple ? (facet.options ?? []) : facetChoices(facet);
  const known = new Set(options.map(({ value }) => value));
  const extra = chosen.filter((value) => !known.has(value));

  return [...options, ...extra.map((value) => ({ value, label: value }))];
}

function isChosen(chosen: string[], value: string) {
  return value ? chosen.includes(value) : chosen.length === 0;
}

import { RailFace, useRail } from "@/ui/shell/tabs";

const ratings = [
  ["", "Avaliar depois"],
  ["correct", "Acertei"],
  ["incorrect", "Preciso revisar"],
  ["corrected", "Corrigi a resposta"],
] as const;

interface Props {
  value: string;
  onChange(value: string): void;
}

export function Rating({ value, onChange }: Props) {
  const rail = useRail(value);

  return (
    <fieldset className="ratingOptions">
      <legend>Autoavaliação</legend>
      <div className="ratingRail paintRail" ref={rail}>
        {ratings.map(([key, label]) => (
          <label key={key} data-tab={key} data-press-group="">
            <input
              type="radio"
              name="selfAssessment"
              value={key}
              checked={value === key}
              onChange={() => onChange(key)}
            />
            <span className="ratingFace" data-relief="">
              {label}
              <RailFace>{label}</RailFace>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

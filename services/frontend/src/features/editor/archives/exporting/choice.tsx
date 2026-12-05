import type { ArchivePlan } from "@atlas/authoring";
import { sizeLabel, volumeLabel } from "../progress";

export function VolumeChoice({
  plan,
  selected,
  disabled,
  completed,
  select,
}: {
  plan: ArchivePlan;
  selected: number;
  disabled: boolean;
  completed: Set<number>;
  select: (value: number) => void;
}) {
  const part = plan.parts[selected];

  if (!part) {
    return null;
  }

  return (
    <>
      <label className="field">
        Volume individual
        <select
          value={selected}
          disabled={disabled}
          onChange={(event) => select(Number(event.currentTarget.value))}
        >
          {plan.parts.map((item, index) => (
            <option key={item.number} value={index}>
              Parte {item.number} · {volumeLabel(item.section)}
              {completed.has(item.number) ? " · salva" : ""}
            </option>
          ))}
        </select>
      </label>
      <p className="volumeDetails">
        {part.filename}
        <br />
        {part.count.toLocaleString("pt-BR")}{" "}
        {part.count === 1 ? "registro" : "registros"} · {sizeLabel(part.bytes)} sem
        compactação
      </p>
    </>
  );
}

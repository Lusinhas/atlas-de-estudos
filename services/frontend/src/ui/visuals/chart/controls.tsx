import { Icon } from "~/ui/elements";
import { formatNumber, toneColor } from "~/ui/visuals/shared";
import { type ChartControl, type PlottedSeries, readVar } from "./layout";

type ControlsProps = {
  controls: ChartControl[];
  values: Record<string, number>;
  onChange: (name: string, value: number) => void;
};

type LegendProps = {
  series: PlottedSeries[];
  active: number | null;
  onSelect: (index: number | null) => void;
};

export function ResetButton({ onReset }: { onReset: () => void }) {
  return (
    <button type="button" className="visual-btn" onClick={onReset}>
      <Icon name="refresh" size={16} />
      <span>Restaurar</span>
    </button>
  );
}

export function Controls({ controls, values, onChange }: ControlsProps) {
  if (controls.length === 0) {
    return null;
  }

  return (
    <div className="chart-controls">
      {controls.map((control) => {
        const current = readVar(values, control.name, control.value);
        const unit = control.unit ? ` ${control.unit}` : "";

        return (
          <label key={control.name} className="visual-slider">
            <span>{control.label}</span>
            <input
              type="range"
              className="visual-slider"
              aria-label={control.label}
              min={control.min}
              max={control.max}
              step={control.step}
              value={current}
              onChange={(event) =>
                onChange(control.name, Number(event.currentTarget.value))
              }
            />
            <output>
              {formatNumber(current)}
              {unit}
            </output>
          </label>
        );
      })}
    </div>
  );
}

export function Legend({ series, active, onSelect }: LegendProps) {
  if (series.length === 0) {
    return null;
  }

  return (
    <section className="chart-legend" aria-label="Séries do gráfico">
      {series.map((entry, index) => {
        const selected = active === index;

        return (
          <button
            key={entry.id}
            type="button"
            className="visual-chip chart-legend-item"
            aria-pressed={selected}
            onClick={() => onSelect(selected ? null : index)}
          >
            <span
              className="chart-swatch"
              data-dashed={entry.dashed || undefined}
              style={{ color: toneColor(entry.color) }}
              aria-hidden="true"
            />
            <span>{entry.label}</span>
          </button>
        );
      })}
    </section>
  );
}

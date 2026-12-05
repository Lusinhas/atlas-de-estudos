import type { Circuit } from "../measure";

interface Props {
  circuit: Circuit;
  change(value: Circuit): void;
}

export function Controls({ circuit, change }: Props) {
  return (
    <div className="pilotControls">
      <label>
        Tensão · {circuit.volts} V
        <input
          type="range"
          min="1"
          max="24"
          value={circuit.volts}
          aria-valuetext={`${circuit.volts} volts`}
          onChange={({ currentTarget }) =>
            change({ ...circuit, volts: currentTarget.valueAsNumber })
          }
        />
      </label>
      <label>
        Resistência · {circuit.ohms} Ω
        <input
          type="range"
          min="1"
          max="24"
          value={circuit.ohms}
          aria-valuetext={`${circuit.ohms} ohms`}
          onChange={({ currentTarget }) =>
            change({ ...circuit, ohms: currentTarget.valueAsNumber })
          }
        />
      </label>
    </div>
  );
}
